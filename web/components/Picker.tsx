import clsx from "clsx";
import { Clickable } from "@/web/components/core/Clickable";
import { Row } from "@/web/components/core/Row";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";

export type PickerOption<T extends string> = {
  readonly value: T;
  readonly label: string;
};

type PickerProps<T extends string> = {
  class?: string;
  value: T;
  options: readonly PickerOption<T>[];
  onChange: (value: T) => void;
  theme?: "cupertino" | "subtle";
  vertical?: boolean;
};

const inactiveBackgroundClassList = [
  "bg-transparent",
  "group-hover:bg-soft-hover",
  "group-active:bg-soft-active",
];
const activeBackgroundClassList = [
  "bg-accent",
  "group-hover:bg-accent-hover",
  "group-active:bg-accent-active",
];
const activeForegroundClassList = [
  "[--color-fg:var(--color-on-accent)]",
  "[--color-fg-strong:var(--color-on-accent)]",
  "[--color-fg-weak:var(--color-on-accent)]",
];
const subtleInactiveClassList = [
  "[--color-fg-strong:var(--color-fg-weak)]",
  "hover:[--color-fg-strong:var(--color-accent-hover)]",
  "active:[--color-fg-strong:var(--color-accent-active)]",
];
const subtleActiveClassList = ["[--color-fg-strong:var(--color-accent-text)]"];
const inactiveBackgroundClasses = clsx(inactiveBackgroundClassList);
const activeBackgroundClasses = clsx(activeBackgroundClassList);
const activeForegroundClasses = clsx(activeForegroundClassList);
const subtleInactiveClasses = clsx(subtleInactiveClassList);
const subtleActiveClasses = clsx(subtleActiveClassList);

export function Picker<T extends string>(props: PickerProps<T>) {
  const theme = props.theme ?? "cupertino";
  const vertical = props.vertical ?? false;
  const Layout = vertical ? Column : Row;

  if (theme === "subtle") {
    return (
      <Layout class={clsx(props.class, "max-w-full")}>
        {props.options.map((option) => (
          <SubtlePickerButton
            key={option.value}
            class="shrink"
            label={option.label}
            active={option.value === props.value}
            onClick={() => props.onChange(option.value)}
          />
        ))}
      </Layout>
    );
  }

  return (
    <Layout
      class={clsx(
        props.class,
        "overflow-hidden rounded-sm border border-accent max-w-full",
      )}
    >
      {props.options.map((option, index) => (
        <SegmentedPickerButton
          key={option.value}
          class="shrink"
          label={option.label}
          active={option.value === props.value}
          last={index === props.options.length - 1}
          vertical={vertical}
          onClick={() => props.onChange(option.value)}
        />
      ))}
    </Layout>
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
        [subtleActiveClasses]: props.active,
        [subtleInactiveClasses]: !props.active,
      })}
      onClick={props.onClick}
    >
      <TextBlock class="shrink min-w-min" style="strong" align="center">
        {props.label}
      </TextBlock>
    </Clickable>
  );
}

type SegmentedPickerButtonProps = {
  class?: string;
  label: string;
  active: boolean;
  last: boolean;
  vertical: boolean;
  onClick: () => void;
};

function SegmentedPickerButton(props: SegmentedPickerButtonProps) {
  return (
    <Clickable
      class={clsx(props.class, "relative group min-h-8", {
        [activeForegroundClasses]: props.active,
        "border-r border-accent": !props.last && !props.vertical,
        "border-b border-accent": !props.last && props.vertical,
      })}
      onClick={props.onClick}
    >
      <div
        class={clsx("absolute z-0 top-0 bottom-0 left-0 right-0", {
          [inactiveBackgroundClasses]: !props.active,
          [activeBackgroundClasses]: props.active,
        })}
      />
      <Row
        class="relative z-1 px-6 py-2 min-w-0"
        xAlign="center"
        yAlign="center"
      >
        <TextBlock class="shrink min-w-min" align="center">
          {props.label}
        </TextBlock>
      </Row>
    </Clickable>
  );
}
