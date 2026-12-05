import clsx from "clsx";
import type { ComponentChildren } from "preact";

type CodeProps = {
  class?: string;
  children?: ComponentChildren;
};

export function Code(props: CodeProps) {
  return (
    <code
      class={clsx(
        props.class,
        "text-[0.9em] font-mono bg-soft px-1 rounded-sm",
      )}
    >
      {props.children}
    </code>
  );
}
