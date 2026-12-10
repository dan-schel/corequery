import clsx from "clsx";
import { useEffect, useRef, useState } from "preact/hooks";
import type { TargetedInputEvent, TargetedKeyboardEvent } from "preact";
import { Grid } from "@/web/components/core/Grid";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Weak } from "@/web/components/core/Weak";
import { Button } from "@/web/components/button/Button";
import { MingcuteCloseLine } from "@/web/components/icons/MingcuteCloseLine";
import { MingcuteCheckLine } from "@/web/components/icons/MingcuteCheckLine";
import { TypeableTime } from "@/web/data/typeable-time";

// TODO: Review this file.

type TypeableTimeInputProps = {
  class?: string;
  onSubmit: (time: Temporal.PlainTime) => void;
  onCancel: () => void;
};

export function TypeableTimeInput(props: TypeableTimeInputProps) {
  const [typed, setTyped] = useState(TypeableTime.blank);
  const inputRef = useRef<HTMLInputElement>(null);
  const time = typed.extractTime();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleBeforeInput(e: TargetedInputEvent<HTMLInputElement>) {
    // We deliberately don't `preventDefault()` here, since doing so breaks
    // backspacing on Android Chrome. The input's own value is never shown.
    if (e.inputType === "insertText") {
      setTyped(typed.type(e.data ?? ""));
    } else if (e.inputType === "deleteContentBackward") {
      setTyped(typed.backspace());
    }
  }

  function handleKeyDown(e: TargetedKeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && time != null) {
      props.onSubmit(time);
    } else if (e.key === "Escape") {
      // Otherwise the popover we're inside closes too.
      e.stopPropagation();
      props.onCancel();
    }
  }

  return (
    <Grid
      class={clsx(
        props.class,
        "grid-cols-[1fr_auto] grid-rows-[1fr_1fr] gap-2",
      )}
    >
      <Grid class="relative row-span-2">
        <input
          ref={inputRef}
          type="text"
          class="opacity-0 relative z-1 outline-none"
          autoComplete="off"
          inputMode="numeric"
          onBeforeInput={handleBeforeInput}
          onKeyDown={handleKeyDown}
        />
        <TextBlock
          class="absolute top-1/2 left-1/2 -translate-1/2 w-max pointer-events-none"
          style="megatitle"
        >
          <Weak>{"0".repeat(Math.max(0, 2 - typed.hour.length))}</Weak>
          {typed.hour}
          {typed.explicitlyDivided ? ":" : <Weak>:</Weak>}
          <Weak>{"0".repeat(Math.max(0, 2 - typed.minute.length))}</Weak>
          {typed.minute}
          {typed.ampm}
          {typed.ampm.length === 1 && <Weak>m</Weak>}
        </TextBlock>
      </Grid>
      <Button
        class="self-end"
        theme="hover"
        icon={MingcuteCloseLine}
        onClick={props.onCancel}
      />
      <Button
        theme="accent"
        icon={MingcuteCheckLine}
        disabled={time == null}
        onClick={() => {
          if (time != null) props.onSubmit(time);
        }}
      />
    </Grid>
  );
}
