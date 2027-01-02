import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";
import { MingcuteTimeLine } from "@/web/components/icons/MingcuteTimeLine";
import { Button } from "@/web/components/button/Button";
import { Divider } from "@/web/components/core/Divider";
import { TimeInput } from "@/web/components/pages/stop/departure-controls/time/TimeInput";
import { NumberWheel } from "@/web/components/NumberWheel";
import { MingcuteCheckLine } from "@/web/components/icons/MingcuteCheckLine";
import { useState } from "preact/hooks";
import { formatDate } from "@/web/data/time-formatting";

type TimeControlsProps = {
  class?: string;
  time: Temporal.PlainDateTime | null;
  onTimeChange: (time: Temporal.PlainDateTime | null) => void;
  onClose: () => void;
  defaultTime: Temporal.PlainDateTime;
};

export function TimeControls(props: TimeControlsProps) {
  const [draftTime, setDraftTime] = useState(props.time ?? props.defaultTime);

  function handleNowClick() {
    props.onTimeChange(null);
    props.onClose();
  }

  function handleTimeChange(time: Temporal.PlainTime) {
    setDraftTime(draftTime.withPlainTime(time));
  }

  function handleDateChange(date: Temporal.PlainDate) {
    setDraftTime(date.toPlainDateTime(draftTime.toPlainTime()));
  }

  function handleSetClick() {
    props.onTimeChange(draftTime);
    props.onClose();
  }

  return (
    <Column class={clsx(props.class, "gap-4 p-4")}>
      {/* mt-1 just looks visually better for some reason :/ */}
      <TextBlock style="subtitle" class="mt-1">
        Set departure time
      </TextBlock>

      <Button
        class="self-start"
        icon={MingcuteTimeLine}
        text="Now"
        onClick={handleNowClick}
      />
      <Column class="gap-2">
        <Column>
          <Divider />
          <TimeInput
            class="h-32"
            value={draftTime.toPlainTime()}
            onChange={handleTimeChange}
          />
          <Divider />
        </Column>
        <NumberWheel
          class="h-12"
          horizontal
          value={draftTime.toPlainDate()}
          onChange={handleDateChange}
          next={(d) => d.add({ days: 1 })}
          prev={(d) => d.subtract({ days: 1 })}
          stringify={(d) => formatDate(d)}
          textStyle="number-wheel-date"
          scrollMultiplier={1.2}
        />
        <Button
          class="self-end"
          icon={MingcuteCheckLine}
          text="Set"
          theme="accent"
          onClick={handleSetClick}
        />
      </Column>
    </Column>
  );
}
