import clsx from "clsx";
import { Grid } from "@/web/components/core/Grid";
import { DepartureTimeControl } from "@/web/components/departure/DepartureTimeControl";
import { DepartureFilterControl } from "@/web/components/departure/DepartureFilterControl";

type DepartureControlsProps = {
  class?: string;
  time: Temporal.PlainDateTime | null;
  onTimeChange: (time: Temporal.PlainDateTime | null) => void;
};

export function DepartureControls(props: DepartureControlsProps) {
  return (
    <Grid class="desktop:pt-6 desktop:px-4">
      <Grid
        class={clsx(
          props.class,
          "grid-cols-[1fr_1fr] desktop:max-w-150 bg-bg-raised divide-x divide-soft-border desktop:border not-desktop:border-b border-soft-border desktop:rounded-lg overflow-hidden",
        )}
      >
        <DepartureTimeControl
          time={props.time}
          onTimeChange={props.onTimeChange}
        />
        <DepartureFilterControl />
      </Grid>
    </Grid>
  );
}
