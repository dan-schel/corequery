import clsx from "clsx";
import { useEffect, useRef, useState } from "preact/hooks";
import type { ComponentChildren, TargetedInputEvent } from "preact";
import { Grid } from "@/web/components/core/Grid";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Button } from "@/web/components/button/Button";
import { MingcuteCloseLine } from "@/web/components/icons/MingcuteCloseLine";
import { MingcuteCheckLine } from "@/web/components/icons/MingcuteCheckLine";
import { TypeableTime } from "@/web/components/pages/stop/departure-controls/time/typeable-time";
import { Column } from "@/web/components/core/Column";

type TypeableTimeInputProps = {
  class?: string;
  onSubmit: (time: Temporal.PlainTime) => void;
  onCancel: () => void;
};

export function TypeableTimeInput(props: TypeableTimeInputProps) {
  const [value, setValue] = useState(TypeableTime.blank);

  const inputRef = useRef<HTMLInputElement>(null);

  const time = value.extractTime();
  const hourHint = "0".repeat(Math.max(0, 2 - value.hour.length));
  const minuteHint = "0".repeat(Math.max(0, 2 - value.minute.length));
  const amPmHint = value.ampm.length === 1 ? "m" : "";

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleBeforeInput(e: TargetedInputEvent<HTMLInputElement>) {
    // Don't run e.preventDefault(); since it breaks backspacing on Android
    // Chrome :/
    if (e.inputType === "insertText") {
      setValue(value.type(e.data ?? ""));
    } else if (e.inputType === "deleteContentBackward") {
      setValue(value.backspace());
    } else if (e.inputType === "insertLineBreak") {
      handleSubmit();
    }
  }

  function handleSubmit() {
    if (time != null) {
      props.onSubmit(time);
    }
  }

  return (
    <Grid class={clsx(props.class, "grid-cols-[1fr_auto] gap-4")}>
      <Grid class="relative">
        <input
          ref={inputRef}
          type="text"
          class="opacity-0 relative z-1 outline-none"
          autoComplete="off"
          onBeforeInput={handleBeforeInput}
        />
        <TextBlock
          class="absolute top-1/2 left-1/2 -translate-1/2 w-max pointer-events-none py-2 border-r-2 border-r-fg animate-cursor-blink"
          style="number-wheel-time"
        >
          <HintText>{hourHint}</HintText>
          {value.hour}
          {value.explicitlyDivided ? ":" : <HintText>:</HintText>}
          <HintText>{minuteHint}</HintText>
          {value.minute}
          {value.ampm}
          <HintText>{amPmHint}</HintText>
        </TextBlock>
      </Grid>
      <Column class="gap-2" yAlign="center">
        <Button
          theme="hover"
          icon={MingcuteCloseLine}
          onClick={props.onCancel}
        />
        <Button
          theme="accent"
          icon={MingcuteCheckLine}
          disabled={time == null}
          onClick={handleSubmit}
        />
      </Column>
    </Grid>
  );
}

type HintTextProps = {
  class?: string;
  children?: ComponentChildren;
};

function HintText(props: HintTextProps) {
  return (
    <span class={clsx(props.class, "text-soft-border")}>{props.children}</span>
  );
}
