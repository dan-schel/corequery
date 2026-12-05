import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import type {
  DynamicPageAccordionData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";

type DynamicPageAccordionProps = {
  class?: string;
  data: DynamicPageAccordionData;
  previousElementType: PreviousElementType;
};

export function DynamicPageAccordion(props: DynamicPageAccordionProps) {
  return (
    <Column class={clsx(props.class)}>{JSON.stringify(props.data)}</Column>
  );
}
