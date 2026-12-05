import clsx from "clsx";
import type {
  DynamicPageButtonData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { Button } from "@/web/components/button/Button";
import { useDynamicPageSystem } from "@/web/components/dynamic-page/use-dynamic-page-system";

type DynamicPageButtonProps = {
  class?: string;
  data: DynamicPageButtonData;
  previousElementType: PreviousElementType;
};

export function DynamicPageButton(props: DynamicPageButtonProps) {
  const { createHref } = useDynamicPageSystem();

  return (
    <Button
      class={clsx(
        props.class,
        "self-start",
        getMarginTop(props.previousElementType),
      )}
      href={createHref(props.data.systemPath)}
      text={props.data.text}
    />
  );
}

function getMarginTop(previousElementType: PreviousElementType) {
  if (previousElementType === "nothing") return "";
  if (previousElementType === "button") return "mt-4";
  if (previousElementType === "service-button") return "mt-4";
  return "mt-8";
}
