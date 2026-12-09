import clsx from "clsx";
import { Clickable } from "@/web/components/core/Clickable";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";
import type { PickerOption } from "@/web/components/Picker";

type SubtlePickerProps<T extends string> = {
  class?: string;
  value: T;
  options: readonly PickerOption<T>[];
  onChange: (value: T) => void;
};

const inactiveClassList = [
  "[--color-fg-strong:var(--color-fg-weak)]",
  "hover:[--color-fg-strong:var(--color-accent-hover)]",
  "active:[--color-fg-strong:var(--color-accent-active)]",
];
const activeClassList = ["[--color-fg-strong:var(--color-accent-text)]"];
const inactiveClasses = clsx(inactiveClassList);
const activeClasses = clsx(activeClassList);

export function SubtlePicker<T extends string>(props: SubtlePickerProps<T>) {
  return (
    <Column class={clsx(props.class, "max-w-full")}>
      {props.options.map((option) => (
        <SubtlePickerButton
          key={option.value}
          class="shrink"
          label={option.label}
          active={option.value === props.value}
          onClick={() => props.onChange(option.value)}
        />
      ))}
    </Column>
  );
}

type SubtlePickerButtonProps = {
  class?: string;
  label: string;
  active: boolean;
  onClick: () => void;
};

function SubtlePickerButton(props: SubtlePickerButtonProps) {
  return (
    <Clickable
      class={clsx(props.class, "px-4 py-2 min-w-0", {
        [activeClasses]: props.active,
        [inactiveClasses]: !props.active,
      })}
      onClick={props.onClick}
    >
      <TextBlock class="shrink min-w-min" style="strong" align="center">
        {props.label}
      </TextBlock>
    </Clickable>
  );
}
