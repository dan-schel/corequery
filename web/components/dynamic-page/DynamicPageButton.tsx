import clsx from "clsx";
import type {
  DynamicPageButtonData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { Button } from "@/web/components/button/Button";
import { useDynamicPageSystem } from "@/web/components/dynamic-page/use-dynamic-page-system";
import { getDynamicPageLinkHref } from "@/web/components/dynamic-page/get-dynamic-page-link-href";
import { DynamicPageUnknownElementAlert } from "@/web/components/dynamic-page/DynamicPageUnknownElementAlert";

type DynamicPageButtonProps = {
  class?: string;
  data: DynamicPageButtonData;
  previousElementType: PreviousElementType;
};

export function DynamicPageButton(props: DynamicPageButtonProps) {
  const { createHref } = useDynamicPageSystem();
  const href = getDynamicPageLinkHref(props.data.link, createHref);

  if (href == null) {
    return (
      <DynamicPageUnknownElementAlert
        class={props.class}
        previousElementType={props.previousElementType}
      />
    );
  }

  return (
    <Button
      class={clsx(
        props.class,
        "self-start",
        getMarginTop(props.previousElementType),
      )}
      href={href}
      text={props.data.text}
    />
  );
}

function getMarginTop(previousElementType: PreviousElementType) {
  if (previousElementType === "nothing") return "";
  if (previousElementType === "button") return "mt-4";
  return "mt-8";
}
