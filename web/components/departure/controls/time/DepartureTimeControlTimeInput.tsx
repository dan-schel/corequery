import clsx from "clsx";
import { useState } from "preact/hooks";
import { hour12To24, hour24To12, posMod } from "@dan-schel/js-utils";
import { Grid } from "@/web/components/core/Grid";
import { TextBlock } from "@/web/components/core/TextBlock";
import { NumberWheel } from "@/web/components/NumberWheel";
import type { PickerOption } from "@/web/components/Picker";
import { TypeableTimeInput } from "@/web/components/departure/controls/time/TypeableTimeInput";
import { DepartureTimeControlAmPmPicker } from "@/web/components/departure/controls/time/DepartureTimeControlAmPmPicker";

type Half = "am" | "pm";

const halfOptions: readonly PickerOption<Half>[] = [
  { value: "am", label: "AM" },
  { value: "pm", label: "PM" },
];

type DepartureTimeControlTimeInputProps = {
  class?: string;
  value: Temporal.PlainTime;
  onChange: (value: Temporal.PlainTime) => void;
};

export function DepartureTimeControlTimeInput(
  props: DepartureTimeControlTimeInputProps,
) {
  const [isTyping, setIsTyping] = useState(false);
  const hour12 = hour24To12(props.value.hour);

  function handleHourChange(hour: number) {
    const hour24 = hour12To24(hour, hour12.half);
    props.onChange(props.value.with({ hour: hour24 }));
  }

  function handleMinuteChange(minute: number) {
    props.onChange(props.value.with({ minute }));
  }

  function handleHalfChange(half: Half) {
    const hour24 = hour12To24(hour12.hour, half);
    props.onChange(props.value.with({ hour: hour24 }));
  }

  if (isTyping) {
    return (
      <TypeableTimeInput
        class={props.class}
        onSubmit={(time) => {
          props.onChange(time);
          setIsTyping(false);
        }}
        onCancel={() => setIsTyping(false)}
      />
    );
  }

  return (
    <Grid class={clsx(props.class, "grid-cols-[1fr_auto_1fr_auto] gap-2")}>
      <NumberWheel
        class="cursor-text"
        value={hour12.hour}
        onChange={handleHourChange}
        next={(c) => posMod(c, 12) + 1}
        prev={(c) => posMod(c - 2, 12) + 1}
        stringify={(c) => c.toFixed()}
        textStyle="number-wheel-time"
        onValueClick={() => setIsTyping(true)}
        scrollMultiplier={1.5}
      />
      <TextBlock class="self-center" style="number-wheel-time">
        :
      </TextBlock>
      <NumberWheel
        class="cursor-text"
        value={props.value.minute}
        onChange={handleMinuteChange}
        next={(c) => posMod(c + 1, 60)}
        prev={(c) => posMod(c - 1, 60)}
        stringify={(c) => c.toFixed().padStart(2, "0")}
        textStyle="number-wheel-time"
        onValueClick={() => setIsTyping(true)}
        scrollMultiplier={1.5}
      />
      <DepartureTimeControlAmPmPicker
        class="self-center"
        value={hour12.half}
        options={halfOptions}
        onChange={handleHalfChange}
      />
    </Grid>
  );
}
