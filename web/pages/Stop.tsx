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
import { defaultFilters } from "@/web/components/departure/controls/filters/dummy-filters";

export default function Stop() {
  const {
    params: { id: stopUrlPath },
  } = useRoute();

  const { foda } = useFoundationalData();

  const stop = useMemo(
    () => foda.stops.getByUrlPath(stopUrlPath ?? ""),
    [foda.stops, stopUrlPath],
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

  const availableFilterGroups = useMemo(
    () => props.stop.departureFilters.createGroups(foda, props.stop.id),
    [foda, props.stop.departureFilters, props.stop.id],
  );

  // TODO: Are we gonna write these to the URL?
  const [selectedTime, setSelectedTime] =
    useState<Temporal.PlainDateTime | null>(null);
  const [selectedFilters, setSelectedFilters] =
    useState<readonly string[]>(defaultFilters);

  const instant =
    selectedTime?.toZonedDateTime(foda.formatTimezone).toInstant() ??
    currentMinute;

  const feeds = props.stop.defaultDepartureFeeds.map((x) => ({
    title: x.name,
    stopId: props.stop.id,
    desiredCount: x.desiredCount,
    filterExpression:
      `${x.filterExpression} ${defaultFilters.join(" ")}`.trim(),
  }));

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

          availableFilterGroups={availableFilterGroups}
          selectedFilters={selectedFilters}
          setSelectedFilters={setSelectedFilters}
        />
        <DepartureFeeds class="z-0" feeds={feeds} instant={instant} />
      </Column>
    </Page>
  );
}
