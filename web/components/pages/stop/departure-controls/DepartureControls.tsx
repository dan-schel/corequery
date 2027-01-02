import clsx from "clsx";
import { Grid } from "@/web/components/core/Grid";
import { DepartureTimeControls } from "@/web/components/pages/stop/departure-controls/DepartureTimeControls";
import { DepartureFilterControls } from "@/web/components/pages/stop/departure-controls/DepartureFilterControls";
import type { FodaStopDepartureFilters } from "@/web/data/foundational-data/foda-stop-departure-filters";
import type { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";

type DepartureControlsProps = {
  class?: string;

  selectedTime: Temporal.PlainDateTime | null;
  onSelectedTimeChange: (time: Temporal.PlainDateTime | null) => void;

  filters: FodaStopDepartureFilters;
  selectedFilter: DepartureFilterExpression;
  setSelectedFilter: (filter: DepartureFilterExpression) => void;
  preferSingleList: boolean;
  setPreferSingleList: (value: boolean) => void;
  isSingleListAnyway: boolean;
};

export function DepartureControls(props: DepartureControlsProps) {
  return (
    <Grid class="desktop:pt-6 desktop:px-4">
      {
        // `relative` here is for the popovers. They can't just be relative to
        // their own buttons, as on mobile, the dropdown expands across the
        // screen.
      }
      <Grid class={clsx(props.class, "relative desktop:max-w-150")}>
        <Grid class="grid-cols-[1fr_1fr] bg-bg-raised divide-x divide-soft-border desktop:border not-desktop:border-b border-soft-border desktop:rounded-lg overflow-hidden">
          <DepartureTimeControls
            time={props.selectedTime}
            onTimeChange={props.onSelectedTimeChange}
          />
          <DepartureFilterControls
            filters={props.filters}
            selectedFilter={props.selectedFilter}
            setSelectedFilter={props.setSelectedFilter}
            preferSingleList={props.preferSingleList}
            setPreferSingleList={props.setPreferSingleList}
            isSingleListAnyway={props.isSingleListAnyway}
          />
        </Grid>
      </Grid>
    </Grid>
  );
}
