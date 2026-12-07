import clsx from "clsx";
import type { ComponentChildren } from "preact";

type WeakProps = {
  class?: string;
  children?: ComponentChildren;
};

export function Weak(props: WeakProps) {
  return (
    <span class={clsx(props.class, "text-fg-weak")}>{props.children}</span>
  );
}
