import clsx from "clsx";
import { Row } from "@/web/components/core/Row";
import { TextBlock } from "@/web/components/core/TextBlock";

const pillStylesArr = [
  "relative",
  "h-5",
  "w-8",
  "rounded-full",
  "border-2",

  "peer-hover:not-peer-disabled:[&>div]:scale-[1.2]",

  "not-peer-checked:border-field-border",
  "not-peer-checked:peer-active:not-peer-disabled:bg-soft-active",

  "peer-checked:border-transparent",
  "peer-checked:bg-accent",
  "peer-checked:peer-active:not-peer-disabled:bg-accent-active",
  "peer-checked:[&>div]:translate-x-3",
  "peer-checked:[&>div]:bg-on-accent",

  "peer-disabled:opacity-50",
];

const circleStylesArr = [
  "absolute",
  "top-0.75",
  "left-0.75",
  "h-2.5",
  "w-2.5",

  "rounded-full",
  "bg-field-border",

  "transition-transform",
  "duration-100",
];

const pillStyles = clsx(pillStylesArr);
const circleStyles = clsx(circleStylesArr);

type SwitchProps = {
  class?: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};

export function Switch(props: SwitchProps) {
  return (
    <Row
      as="label"
      yAlign="center"
      class={clsx(props.class, "gap-4 cursor-pointer")}
    >
      <input
        type="checkbox"
        role="switch"

        // `sr-only` = screen reader only, i.e. hide it.
        class="peer sr-only"

        checked={props.checked}
        onChange={(e) => props.onChange(e.currentTarget.checked)}

        disabled={props.disabled}
      />

      <div class={pillStyles}>
        <div class={circleStyles} />
      </div>

      <TextBlock class="select-none shrink py-1 peer-disabled:text-fg-weak">
        {props.label}
      </TextBlock>
    </Row>
  );
}
