import clsx from "clsx";
import { Row } from "@/web/components/core/Row";
import { TextBlock } from "@/web/components/core/TextBlock";

type SwitchProps = {
  class?: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

const trackClassList = [
  "relative",
  "h-5",
  "w-8",
  "rounded-full",
  "border-2",

  "not-peer-checked:border-field-border",
  "not-peer-checked:peer-active:bg-soft-active",

  "peer-checked:border-transparent",
  "peer-checked:bg-accent",
  "peer-checked:peer-active:bg-accent-active",
];
const trackClasses = clsx(trackClassList);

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
      <div class={trackClasses}>
        <div
          class={clsx(
            "absolute top-0.5 left-0.5 h-2.5 w-2.5 peer-hover:scale-[1.2] rounded-full bg-field-border transition-transform duration-200",
            {
              "translate-x-3 bg-on-accent": props.checked,
            },
          )}
        />
      </div>
      <TextBlock class="select-none">{props.label}</TextBlock>
    </Row>
  );
}
