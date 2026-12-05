import clsx from "clsx";
import { Column } from "@/web/components/core/Column";
import type { DynamicPageServiceButtonData } from "@/web/components/dynamic-page/types";

type DynamicPageServiceButtonProps = {
  class?: string;
  data: DynamicPageServiceButtonData;
};

export function DynamicPageServiceButton(props: DynamicPageServiceButtonProps) {
  return (
    <Column class={clsx(props.class)}>{JSON.stringify(props.data)}</Column>
  );
}
