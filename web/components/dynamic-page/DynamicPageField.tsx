import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import type {
  DynamicPageFieldData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";

type DynamicPageFieldProps = {
  class?: string;
  data: DynamicPageFieldData;
  previousElementType: PreviousElementType;
};

export function DynamicPageField(props: DynamicPageFieldProps) {
  return (
    <Column class={clsx(props.class)}>{JSON.stringify(props.data)}</Column>
  );
}
