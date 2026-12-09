import clsx from "clsx";
import { Clickable } from "@/web/components/core/Clickable";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";
import type { PickerOption } from "@/web/components/Picker";

type DepartureTimeControlAmPmPicker<T extends string> = {
  class?: string;
  value: T;
  options: readonly PickerOption<T>[];
  onChange: (value: T) => void;
};

export function DepartureTimeControlAmPmPicker<T extends string>(
  props: DepartureTimeControlAmPmPicker<T>,
) {
  return (
    <Column class={clsx(props.class, "max-w-full")}>
      {props.options.map((option) => (
        <PickerButton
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

type PickerButtonProps = {
  class?: string;
  label: string;
  active: boolean;
  onClick: () => void;
};

function PickerButton(props: PickerButtonProps) {
  return (
    <Clickable
      class={clsx(props.class, "px-4 py-3 min-w-0", {
        "[--color-fg-strong:var(--color-accent-text)]": props.active,
        "[--color-fg-strong:var(--color-fg-weak)] hover:[--color-fg-strong:var(--color-accent-hover)] active:[--color-fg-strong:var(--color-accent-active)]":
          !props.active,
      })}
      onClick={props.onClick}
    >
      <TextBlock class="shrink min-w-min" style="subtitle" align="center">
        {props.label}
      </TextBlock>
    </Clickable>
  );
}
