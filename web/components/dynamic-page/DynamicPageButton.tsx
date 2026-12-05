import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import type {
  DynamicPageButtonData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";

type DynamicPageButtonProps = {
  class?: string;
  data: DynamicPageButtonData;
  previousElementType: PreviousElementType;
};

export function DynamicPageButton(props: DynamicPageButtonProps) {
  return (
    <Column class={clsx(props.class)}>{JSON.stringify(props.data)}</Column>
  );
}
