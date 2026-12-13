import type {
  StopConfig,
  TagSuccessionConfig,
  GetCanonicalLinesServingStopConfig,
  GetDepartureFiltersForStopConfig,
  GetDefaultDepartureFeedsForStopConfig,
} from "@/server/config/index.js";
import { Tags } from "@/server/data/tags.js";
import { Location } from "@/server/data/location.js";
import { StopDefaultDepartureFeed } from "@/server/data/stop/stop-default-departure-feed.js";
import { StopDepartureFilters } from "@/server/data/stop/stop-departure-filters.js";
import { StopPosition } from "@/server/data/stop/stop-position.js";

type StopFields<CustomContextType> = {
  readonly id: number;
  readonly name: string;
  readonly tags: Tags;
  readonly urlPath: string;
  readonly location: Location | null;
  readonly positions: readonly StopPosition[];

  readonly canonicalLinesServingStop: readonly number[];
  readonly departureFilters: StopDepartureFilters<CustomContextType>;
  readonly defaultDepartureFeeds: readonly StopDefaultDepartureFeed[];
};

export class Stop<CustomContextType> {
  readonly id: number;
  readonly name: string;
  readonly tags: Tags;
  readonly urlPath: string;
  readonly location: Location | null;
  readonly positions: readonly StopPosition[];

  readonly canonicalLinesServingStop: readonly number[];
  readonly departureFilters: StopDepartureFilters<CustomContextType>;
  readonly defaultDepartureFeeds: readonly StopDefaultDepartureFeed[];

  constructor(fields: StopFields<CustomContextType>) {
    this.id = fields.id;
    this.name = fields.name;
    this.tags = fields.tags;
    this.urlPath = fields.urlPath;
    this.location = fields.location;
    this.positions = fields.positions;

    this.canonicalLinesServingStop = fields.canonicalLinesServingStop;
    this.departureFilters = fields.departureFilters;
    this.defaultDepartureFeeds = fields.defaultDepartureFeeds;
  }

  static build<CustomContextType>(
    stopConfig: StopConfig,
    stopTagSuccession: TagSuccessionConfig,
    getCanonicalLinesServingStop: GetCanonicalLinesServingStopConfig,
    getDepartureFiltersForStop: GetDepartureFiltersForStopConfig<CustomContextType>,
    getDefaultDepartureFeedsForStop: GetDefaultDepartureFeedsForStopConfig,
  ): Stop<CustomContextType> {
    const positions = StopPosition.buildAll(stopConfig.positions);
    const tags = Tags.build(stopConfig.tags, stopTagSuccession);

    const canonicalLinesServingStop = getCanonicalLinesServingStop(
      stopConfig.id,
      tags,
    );
    const departureFilters = getDepartureFiltersForStop(stopConfig.id, tags);

    const defaultDepartureFeeds = getDefaultDepartureFeedsForStop(
      stopConfig.id,
      tags,
    );
    if (defaultDepartureFeeds.length === 0) {
      throw new Error(`Stop #${stopConfig.id} has no default departure feeds.`);
    }

    return new Stop<CustomContextType>({
      id: stopConfig.id,
      name: stopConfig.name,
      tags: Tags.build(stopConfig.tags, stopTagSuccession),
      urlPath: stopConfig.urlPath,
      location: Location.buildIfPresent(stopConfig.location),
      positions: positions,

      canonicalLinesServingStop,
      departureFilters: StopDepartureFilters.build(
        departureFilters,
        canonicalLinesServingStop,
        positions,
      ),
      defaultDepartureFeeds: StopDefaultDepartureFeed.buildAll(
        defaultDepartureFeeds,
      ),
    });
  }

  with(
    newValues: Partial<StopFields<CustomContextType>>,
  ): Stop<CustomContextType> {
    return new Stop({ ...this, ...newValues });
  }

  /** e.g. `"Sandringham" (#1)` */
  get debugName(): string {
    return `"${this.name}" (#${this.id})`;
  }
}
