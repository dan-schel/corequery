import clsx from "clsx";
import type {
  DynamicPageParagraphData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { TextBlock } from "@/web/components/core/TextBlock";
import { InlineMarkdown } from "@/web/components/markdown/InlineMarkdown";

type DynamicPageParagraphProps = {
  class?: string;
  data: DynamicPageParagraphData;
  previousElementType: PreviousElementType;
};

export function DynamicPageParagraph(props: DynamicPageParagraphProps) {
  const isMarkdown = props.data.isMarkdown ?? false;

  return (
    <TextBlock
      class={clsx(props.class, {
        "mt-8": props.previousElementType !== "nothing",
      })}
    >
      {isMarkdown ? (
        <InlineMarkdown markdown={props.data.text} />
      ) : (
        props.data.text
      )}
    </TextBlock>
  );
}
