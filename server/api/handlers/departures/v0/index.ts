import type { DEPARTURES_V0 } from "@/shared/apis/index.js";
import type {
  ApiContext,
  ServerFodaSyncedResultOf,
} from "@/server/api/types.js";
import type { ServerArgsOf, ServerResultOf } from "@/server/api/types.js";
import { applyFodaSyncedResult } from "@/server/api/handlers/foda-synced-handler.js";
import { ArgsError } from "@/server/api/args-error.js";
import { itsOk, nonNull, unique } from "@dan-schel/js-utils";
import type { LightweightDeparture } from "@/server/data/index.js";
import { toApiResult } from "@/server/api/handlers/departures/v0/to-api-result.js";
import { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression.js";
import { DepartureFilter } from "@/server/data/departure-filters/departure-filter.js";
import type { Corequery } from "@/server/corequery.js";

type DeparturesV0ApiResult = ServerFodaSyncedResultOf<typeof DEPARTURES_V0>;
type DeparturesV0ApiFeedResult = DeparturesV0ApiResult["feeds"][number];
export type DeparturesV0ApiDeparture =
  DeparturesV0ApiFeedResult["departures"][number];

type DeparturesV0ApiArgs = ServerArgsOf<typeof DEPARTURES_V0>;
type DeparturesV0ApiFeedArgs = DeparturesV0ApiArgs["feeds"][number];
type DeparturesV0ApiSkips = DeparturesV0ApiFeedArgs["skips"][number];

export async function handle<CustomContextType>(
  ctx: ApiContext<CustomContextType>,
  args: ServerArgsOf<typeof DEPARTURES_V0>,
): Promise<ServerResultOf<typeof DEPARTURES_V0>> {
  return applyFodaSyncedResult(ctx, async () => {
    // Parse everything and throw if its invalid.
    const feeds = parseFeeds(args.feeds, ctx.app);
    const instant = parseInstant(args.instant);
    const dirtn = args.direction;

    // Prepare the mutable results array which will be returned at the end. For
    // any feeds where the `stopId` was invalid, what we create now is exactly
    // what will be returned (we don't touch it again).
    const noFilter = DepartureFilterExpression.EMPTY.asString();
    const results: DeparturesV0ApiFeedResult[] = feeds.map((f) => ({
      departures: [],

      // TODO: We're remembering to use `amendedFilterExpression` on the
      // frontend, right?
      amendedFilterExpression: f.stopId == null ? noFilter : f.filterExpression,
    }));

    const uniqueGivenStops = unique(feeds.map((f) => f.stopId)).filter(nonNull);

    for (const stopId of uniqueGivenStops) {
      // Find the feeds for this stop, and compile their filters. We're gonna
      // use the same departure iterator for all feeds for the same stop, so
      // save iterating though the same departures multiple times.
      const relevantFeeds = feeds
        .filter((f) => f.stopId === stopId)
        .map((f) => {
          const compilationResult = f.filter.compile(ctx.app, stopId);
          const amendedFilter = compilationResult.amendedExpression.asString();

          return {
            ...f,
            amendedFilterExpression: amendedFilter,
            filterFunc: compilationResult.func,
          };
        });

      // But first, set `amendedFilterExpression` for each relevant feed.
      for (const feed of relevantFeeds) {
        const resultsEntry = itsOk(results[feed.index]);
        resultsEntry.amendedFilterExpression = feed.amendedFilterExpression;
      }

      // Then create the iterator.
      const services = ctx.app.services;
      const iterator = services.getDeparturesIterator(stopId, instant, dirtn);

      while (!allFeedsSatisfied(relevantFeeds, results)) {
        // We keep looping until all relevant feeds are satisfied, or the
        // iterator runs out of departures (i.e. `peek()` returns `null`).
        const candidate = await iterator.peek();
        if (candidate == null) break;

        // Any feed the departure is destined for will have its entry in
        // `results` appended to this list (so we only `skip()`, `take()`, and
        // `toApiResult()` the departure once, regardless of how many feeds it
        // matches).
        const matchingResultsEntries: DeparturesV0ApiFeedResult[] = [];

        // Find all the feeds which want this departure.
        for (const feed of relevantFeeds) {
          const resultsEntry = itsOk(results[feed.index]);

          if (resultsEntry.departures.length >= feed.desiredCount) continue;
          if (!feed.filterFunc(candidate)) continue;
          if (isSkipped(candidate, feed.skips)) continue;

          matchingResultsEntries.push(resultsEntry);
        }

        // `skip()` if there weren't any.
        if (matchingResultsEntries.length === 0) {
          await iterator.skip();
          continue;
        }

        // Otherwise, `take()`, convert it for use in the API results, and push
        // it to all the feeds' results entries.
        const departure = await toApiResult(ctx.app, await iterator.take());
        for (const resultsEntry of matchingResultsEntries) {
          resultsEntry.departures.push(departure);
        }
      }
    }

    return { feeds: results };
  });
}

function parseFeeds<CustomContextType>(
  feeds: DeparturesV0ApiFeedArgs[],
  app: Corequery<CustomContextType>,
) {
  if (feeds.length < 1) throw new ArgsError("No feeds provided.");
  if (feeds.length > 4) throw new ArgsError("Too many feeds.");

  return feeds.map((feed, i) => {
    if (feed.desiredCount < 1) throw new ArgsError("Desired count too low.");
    if (feed.desiredCount > 50) throw new ArgsError("Desired count too high.");

    const filterExp = DepartureFilterExpression.parse(feed.filterExpression);
    if (filterExp == null) throw new ArgsError("Invalid syntax in filter.");

    return {
      ...feed,
      index: i,
      filter: new DepartureFilter(filterExp),

      // Overwrite the `stopId` if missing, so future code doesn't try to use
      // it. While the _result_ of this API will be FODA-synced, nothing
      // prevents the frontend possibly using outdated FODA when forming the
      // request, so we wanna be nice (rather than throwing), and let the
      // frontend handle it gracefully (it'll just get no results for this
      // query).
      stopId: app.stops.has(feed.stopId) ? feed.stopId : null,
    };
  });
}

function parseInstant(instant: string) {
  try {
    return Temporal.Instant.from(instant);
  } catch {
    throw new ArgsError(`Couldn't convert "${instant}" to an instant.`);
  }
}

function allFeedsSatisfied(
  feeds: { index: number; desiredCount: number }[],
  results: DeparturesV0ApiFeedResult[],
) {
  for (const feed of feeds) {
    const departuresFound = itsOk(results[feed.index]).departures.length;
    const departuresDesired = feed.desiredCount;

    if (departuresFound < departuresDesired) return false;
  }
  return true;
}

function isSkipped(
  departure: LightweightDeparture,
  skips: DeparturesV0ApiSkips[],
) {
  // TODO: Should consider `movementIndex`, as looping services might appear
  // multiple times in the same departures list.
  return skips.some(
    (s) =>
      s.sourceId === departure.sourceId &&
      s.intrasourceId === departure.intrasourceId,
  );
}
