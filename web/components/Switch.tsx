import clsx from "clsx";
import { Row } from "@/web/components/core/Row";
import { TextBlock } from "@/web/components/core/TextBlock";

const pillStylesArr = [
  "relative",
  "h-5",
  "w-8",
  "rounded-full",
  "border-2",

  "peer-hover:[&>div]:scale-[1.2]",

  "not-peer-checked:border-field-border",
  "not-peer-checked:peer-active:bg-soft-active",

  "peer-checked:border-transparent",
  "peer-checked:bg-accent",
  "peer-checked:peer-active:bg-accent-active",
  "peer-checked:[&>div]:translate-x-3",
  "peer-checked:[&>div]:bg-on-accent",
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
      />

      <div class={pillStyles}>
        <div class={circleStyles} />
      </div>

      <TextBlock class="select-none shrink py-1">{props.label}</TextBlock>
    </Row>
  );
}
