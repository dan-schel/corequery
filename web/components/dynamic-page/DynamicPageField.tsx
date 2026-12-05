import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import type { DynamicPageFieldData } from "@/web/components/dynamic-page/types";

type DynamicPageFieldProps = {
  class?: string;
  data: DynamicPageFieldData;
};

export function DynamicPageField(props: DynamicPageFieldProps) {
  return (
    <Column class={clsx(props.class)}>{JSON.stringify(props.data)}</Column>
  );
}
