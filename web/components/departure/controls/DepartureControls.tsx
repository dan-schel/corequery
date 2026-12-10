import clsx from "clsx";
import { Grid } from "@/web/components/core/Grid";
import { DepartureTimeControls } from "@/web/components/departure/controls/time/DepartureTimeControls";
import { DepartureFilterControls } from "@/web/components/departure/controls/filters/DepartureFilterControls";

// TODO: Review this file.

type DepartureControlsProps = {
  class?: string;
  selectedTime: Temporal.PlainDateTime | null;
  onSelectedTimeChange: (time: Temporal.PlainDateTime | null) => void;
  selectedFilters: readonly string[];
  setSelectedFilters: (filters: readonly string[]) => void;
};

export function DepartureControls(props: DepartureControlsProps) {
  return (
    <Grid class="desktop:pt-6 desktop:px-4">
      {/*
        The dropdowns position themselves relative to this element. It needs a
        z-index so they (and their covers) stack above the departure feeds,
        whose rows use `HoverSquareButtonHousing` (which has a z-1 layer
        internally).
      */}
      <Grid class={clsx(props.class, "relative z-2 desktop:max-w-150")}>
        <Grid class="grid-cols-[1fr_1fr] bg-bg-raised divide-x divide-soft-border desktop:border not-desktop:border-b border-soft-border desktop:rounded-lg overflow-hidden">
          <DepartureTimeControls
            time={props.selectedTime}
            onTimeChange={props.onSelectedTimeChange}
          />
          <DepartureFilterControls
            selectedFilters={props.selectedFilters}
            setSelectedFilters={props.setSelectedFilters}
          />
        </Grid>
      </Grid>
    </Grid>
  );
}
