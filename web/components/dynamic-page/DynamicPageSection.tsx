import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import type {
  DynamicPageSectionData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { TextBlock } from "@/web/components/core/TextBlock";
import { DynamicPageElementList } from "@/web/components/dynamic-page/DynamicPageElementList";

type DynamicPageSectionProps = {
  class?: string;
  data: DynamicPageSectionData;
  previousElementType: PreviousElementType;
};

export function DynamicPageSection(props: DynamicPageSectionProps) {
  return (
    <Column
      class={clsx(props.class, "gap-8", {
        "mt-12": props.previousElementType !== "nothing",
      })}
    >
      <TextBlock style="subtitle">{props.data.title}</TextBlock>
      <DynamicPageElementList
        data={props.data.content}
        previousElementType="nothing"
      />
    </Column>
  );
}
