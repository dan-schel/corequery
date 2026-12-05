import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import type { DynamicPageSectionData } from "@/web/components/dynamic-page/types";

type DynamicPageSectionProps = {
  class?: string;
  data: DynamicPageSectionData;
};

export function DynamicPageSection(props: DynamicPageSectionProps) {
  return (
    <Column class={clsx(props.class)}>{JSON.stringify(props.data)}</Column>
  );
}
