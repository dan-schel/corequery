import clsx from "clsx";
import { Clickable } from "@/web/components/core/Clickable";
import { Column } from "@/web/components/core/Column";
import {
  TextBlock,
  type TextBlockProps,
} from "@/web/components/core/TextBlock";
import type { PickerOption } from "@/web/components/Picker";

type SubtlePickerProps<T extends string> = {
  class?: string;
  value: T;
  options: readonly PickerOption<T>[];
  onChange: (value: T) => void;
  textStyle?: TextBlockProps["style"];
};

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
          textStyle={props.textStyle}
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
  textStyle?: TextBlockProps["style"];
};

function SubtlePickerButton(props: SubtlePickerButtonProps) {
  const textStyle = props.textStyle ?? "strong";

  return (
    <Clickable
      class={clsx(props.class, "px-4 py-2 min-w-0", {
        "[--color-fg-strong:var(--color-accent-text)]": props.active,
        "[--color-fg-strong:var(--color-fg-weak)] hover:[--color-fg-strong:var(--color-accent-hover)] active:[--color-fg-strong:var(--color-accent-active)]":
          !props.active,
      })}
      onClick={props.onClick}
    >
      <TextBlock class="shrink min-w-min" style={textStyle} align="center">
        {props.label}
      </TextBlock>
    </Clickable>
  );
}
