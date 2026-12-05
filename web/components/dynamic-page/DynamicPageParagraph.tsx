import clsx from "clsx";
import type { DynamicPageParagraphData } from "@/web/components/dynamic-page/types";
import { TextBlock } from "@/web/components/core/TextBlock";

type DynamicPageParagraphProps = {
  class?: string;
  data: DynamicPageParagraphData;
};

export function DynamicPageParagraph(props: DynamicPageParagraphProps) {
  return <TextBlock class={clsx(props.class)}>{props.data.text}</TextBlock>;
}
