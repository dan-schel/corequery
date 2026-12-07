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
  "border-field-border",

  "peer-checked:border-accent",
  "peer-checked:bg-accent",
  "peer-focus-visible:outline-2",
  "peer-focus-visible:outline-offset-2",
  "peer-focus-visible:outline-accent",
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
        class="peer sr-only"
        checked={props.checked}
        onChange={(e) => props.onChange(e.currentTarget.checked)}
      />
      <div class={trackClasses}>
        <div
          class={clsx(
            "absolute top-0.5 left-0.5 h-3 w-3 rounded-full bg-field-border transition-transform",
            { "translate-x-3 bg-on-accent": props.checked },
          )}
        />
      </div>
      <TextBlock>{props.label}</TextBlock>
    </Row>
  );
}
