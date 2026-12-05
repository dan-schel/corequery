import clsx from "clsx";
import { TextBlock } from "@/web/components/core/TextBlock";
import type { DynamicPageFieldValueStyle } from "@/web/components/dynamic-page/types";
import { Pill } from "@/web/components/Pill";
import { VerticalBleed } from "@/web/components/core/VerticalBleed";
import { getTextBoxHeightRem } from "@/web/components/core/TextBoxTrim";
import { assertNever } from "@dan-schel/js-utils";
import { Code } from "@/web/components/core/Code";

type DynamicPageFieldValueProps = {
  class?: string;
  value: string;
  style?: DynamicPageFieldValueStyle;
};

export function DynamicPageFieldValue(props: DynamicPageFieldValueProps) {
  const style = props.style ?? "text";

  if (style === "text") {
    return <TextBlock class={clsx(props.class)}>{props.value}</TextBlock>;
  } else if (style === "code") {
    return (
      <TextBlock class={clsx(props.class)}>
        <Code>{props.value}</Code>
      </TextBlock>
    );
  } else if (style === "info-pill") {
    return (
      <VerticalBleed
        class={props.class}
        heightRem={getTextBoxHeightRem("text-md")}
      >
        <Pill type="info" text={props.value} />
      </VerticalBleed>
    );
  } else if (style === "error-pill") {
    return (
      <VerticalBleed
        class={props.class}
        heightRem={getTextBoxHeightRem("text-md")}
      >
        <Pill type="error" text={props.value} />
      </VerticalBleed>
    );
  } else if (style === "warning-pill") {
    return (
      <VerticalBleed
        class={props.class}
        heightRem={getTextBoxHeightRem("text-md")}
      >
        <Pill type="warning" text={props.value} />
      </VerticalBleed>
    );
  } else if (style === "success-pill") {
    return (
      <VerticalBleed
        class={props.class}
        heightRem={getTextBoxHeightRem("text-md")}
      >
        <Pill type="success" text={props.value} />
      </VerticalBleed>
    );
  } else {
    assertNever(style);
  }
}
