import { useState } from "preact/hooks";
import { MingcuteTimeLine } from "@/web/components/icons/MingcuteTimeLine";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import { useNow } from "@/web/hooks/use-now";
import { formatRelativeTime } from "@/web/data/time-formatting";
import { DepartureControlsPopover } from "@/web/components/pages/stop/departure-controls/DepartureControlsPopover";
import { TimeControls } from "@/web/components/pages/stop/departure-controls/time/TimeControls";

type DepartureTimeControlsProps = {
  class?: string;
  time: Temporal.PlainDateTime | null;
  onTimeChange: (time: Temporal.PlainDateTime | null) => void;
};

export function DepartureTimeControls(props: DepartureTimeControlsProps) {
  const { foda } = useFoundationalData();
  const { currentMinute } = useNow();

  const now = currentMinute
    .toZonedDateTimeISO(foda.formatTimezone)
    .toPlainDateTime();

  // Incremented each time the popover opens (mostly just so the time input
  // resets, i.e. closes the typeable time input).
  const [popoverContentKey, setPopoverContentKey] = useState(0);

  function handleOpen() {
    setPopoverContentKey((x) => x + 1);
  }

  return (
    <DepartureControlsPopover
      class={props.class}
      icon={MingcuteTimeLine}
      label={props.time == null ? "Now" : formatRelativeTime(props.time, now)}
      active={props.time != null}
      align="left"
      onOpen={handleOpen}
    >
      {(close) => (
        <TimeControls
          key={popoverContentKey}
          time={props.time}
          defaultTime={now}
          onTimeChange={(time) => props.onTimeChange(time)}
          onClose={close}
        />
      )}
    </DepartureControlsPopover>
  );
}
