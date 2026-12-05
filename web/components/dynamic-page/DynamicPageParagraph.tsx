import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import type { DynamicPageParagraphData } from "@/web/components/dynamic-page/types";

type DynamicPageParagraphProps = {
  class?: string;
  data: DynamicPageParagraphData;
};

export function DynamicPageParagraph(props: DynamicPageParagraphProps) {
  return (
    <Column class={clsx(props.class)}>{JSON.stringify(props.data)}</Column>
  );
}
