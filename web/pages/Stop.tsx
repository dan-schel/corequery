import { Column } from "@/web/components/core/Column";
import { Page } from "@/web/components/page/Page";
import { useRoute } from "preact-iso";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import { NotFoundPage } from "@/web/components/NotFoundPage";
import { useMemo, useState } from "preact/hooks";
import { LinesList } from "@/web/components/LinesList";
import { useCollapsingHeaders } from "@/web/components/page/header/use-collapsing-mobile-header";
import { DepartureFeeds } from "@/web/components/departure/DepartureFeeds";
import { useNow } from "@/web/hooks/use-now";
import type { FodaStop } from "@/web/data/foundational-data/foda-stop";
import { CorequeryUrls } from "@/web/pages/corequery-urls";
import { DepartureControls } from "@/web/components/departure/controls/DepartureControls";
import { useTerminology } from "@/web/hooks/use-terminology";
import { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";
import z from "zod";

const routeSchema = z.object({
  params: z.object({
    id: z.string(),
  }),
});

export default function Stop() {
  const rawRoute = useRoute();
  const route = routeSchema.safeParse(rawRoute);

  if (!route.success) {
    // Maybe in a newer version of the frontend, these params would be valid?
    return <NotFoundPage afterConfirming="frontend-version" />;
  }

  return <StopPageWithValidRoute route={route.data} />;
}

type StopPageWithValidRouteProps = {
  route: z.infer<typeof routeSchema>;
};

function StopPageWithValidRoute(props: StopPageWithValidRouteProps) {
  const { foda } = useFoundationalData();
  const urlPath = props.route.params.id;

  const stop = useMemo(
    () => foda.stops.getByUrlPath(urlPath),
    [foda.stops, urlPath],
  );

  if (stop == null) {
    return <NotFoundPage afterConfirming="foundational-data-version" />;
  }

  return <StopPageContent key={stop.id} stop={stop} />;
}

type StopPageContentProps = {
  stop: FodaStop;
};

function StopPageContent(props: StopPageContentProps) {
  const { foda } = useFoundationalData();
  const { currentMinute } = useNow();
  const { pluralServicesTerm } = useTerminology();

  // TODO: Are we gonna write these to the URL?
  const [selectedTime, setSelectedTime] =
    useState<Temporal.PlainDateTime | null>(null);
  const [selectedFilter, setSelectedFilter] =
    useState<DepartureFilterExpression>(DepartureFilterExpression.DEFAULT);
  const [preferSingleList, setPreferSingleList] = useState(false);

  const instant =
    selectedTime?.toZonedDateTime(foda.formatTimezone).toInstant() ??
    currentMinute;

  const feeds = useMemo(() => {
    const filters = props.stop.departureFilters;
    const forceSingleList = filters.shouldForceSingleList(selectedFilter, foda);

    if (forceSingleList || preferSingleList) {
      return [
        {
          title: forceSingleList
            ? `Filtered ${pluralServicesTerm}`
            : `All ${pluralServicesTerm}`,
          stopId: props.stop.id,
          desiredCount: 10,
          filterExpression: selectedFilter.asString(),
        },
      ];
    } else {
      return props.stop.defaultDepartureFeeds.map((x) => {
        return {
          title: x.name,
          stopId: props.stop.id,
          desiredCount: x.desiredCount,
          filterExpression: selectedFilter.union(x.filter).asString(),
        };
      });
    }
  }, [foda, pluralServicesTerm, preferSingleList, props.stop, selectedFilter]);

  return (
    <Page
      {...useCollapsingHeaders({
        title: props.stop.name,
        back: {
          href: CorequeryUrls.home,
          text: "Home",
        },
        additionalContent: (
          <LinesList lineIds={props.stop.canonicalLinesServingStop} withLinks />
        ),
      })}
    >
      <Column>
        <DepartureControls
          class="z-1"

          selectedTime={selectedTime}
          onSelectedTimeChange={setSelectedTime}

          filters={props.stop.departureFilters}
          selectedFilter={selectedFilter}
          setSelectedFilter={setSelectedFilter}
          preferSingleList={preferSingleList}
          setPreferSingleList={setPreferSingleList}
          isSingleListAnyway={props.stop.defaultDepartureFeeds.length < 2}
        />
        <DepartureFeeds class="z-0" feeds={feeds} instant={instant} />
      </Column>
    </Page>
  );
}
