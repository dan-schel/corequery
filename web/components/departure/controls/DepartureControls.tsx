import clsx from "clsx";
import { Grid } from "@/web/components/core/Grid";
import { DepartureTimeControls } from "@/web/components/departure/controls/DepartureTimeControls";
import { DepartureFilterControls } from "@/web/components/departure/controls/DepartureFilterControls";
import type { FodaStopDepartureFilterGroup } from "@/web/data/foundational-data/foda-stop-departure-filters";

type DepartureControlsProps = {
  class?: string;

  selectedTime: Temporal.PlainDateTime | null;
  onSelectedTimeChange: (time: Temporal.PlainDateTime | null) => void;

  availableFilterGroups: FodaStopDepartureFilterGroup[];
  selectedFilters: readonly string[];
  setSelectedFilters: (filters: readonly string[]) => void;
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
            availableFilterGroups={props.availableFilterGroups}
            selectedFilters={props.selectedFilters}
            setSelectedFilters={props.setSelectedFilters}
          />
        </Grid>
      </Grid>
    </Grid>
  );
}
