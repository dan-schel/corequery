import type { ComponentChildren } from "preact";
import { Clickable } from "@/web/components/core/Clickable";
import clsx from "clsx";
import { ContentOrSpinner } from "@/web/components/button/ContentOrSpinner";

type AccentButtonHousingProps = {
  class?: string;
  children?: ComponentChildren;
  onClick?: () => void;
  href?: string;
  onHrefClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  rounding?: keyof typeof roundingStyles;
};

const parentStylesArr = [
  "relative",
  "group",

  "not-disabled:[--color-fg:var(--color-on-accent)]",
  "not-disabled:[--color-fg-strong:var(--color-on-accent)]",
  "not-disabled:[--color-fg-weak:var(--color-on-accent)]",
  "disabled:[--color-fg:var(--color-fg-weak)]",
  "disabled:[--color-fg-strong:var(--color-fg-weak)]",
];
const parentStyles = clsx(parentStylesArr);

const backgroundStylesArr = [
  "absolute",

  "z-0",
  "top-0",
  "bottom-0",
  "left-0",
  "right-0",

  "group-not-disabled:bg-accent",
  "group-not-disabled:group-hover:bg-accent-hover",
  "group-not-disabled:group-active:bg-accent-active",

  "border",
  "group-not-disabled:border-transparent",
  "group-disabled:border-soft-border-disabled",
];
const backgroundStyles = clsx(backgroundStylesArr);

const roundingStyles = {
  sm: "rounded-sm",
  lg: "rounded-lg",
  full: "rounded-full",
  none: "",
};

export function AccentButtonHousing(props: AccentButtonHousingProps) {
  const roundingStyle = roundingStyles[props.rounding ?? "sm"];

  return (
    <Clickable
      class={clsx(props.class, parentStyles, roundingStyle)}
      onClick={props.onClick}
      href={props.href}
      onHrefClick={props.onHrefClick}
      disabled={(props.disabled ?? false) || (props.loading ?? false)}
    >
      <div class={clsx(backgroundStyles, roundingStyle)} />
      <ContentOrSpinner class="z-1" loading={props.loading ?? false}>
        {props.children}
      </ContentOrSpinner>
    </Clickable>
  );
}
