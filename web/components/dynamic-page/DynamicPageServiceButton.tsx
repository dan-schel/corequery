import clsx from "clsx";
import type {
  DynamicPageServiceButtonData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { Button } from "@/web/components/button/Button";
import { CorequeryUrls } from "@/web/pages/corequery-urls";

type DynamicPageServiceButtonProps = {
  class?: string;
  data: DynamicPageServiceButtonData;
  previousElementType: PreviousElementType;
};

export function DynamicPageServiceButton(props: DynamicPageServiceButtonProps) {
  return (
    <Button
      class={clsx(
        props.class,
        "self-start",
        getMarginTop(props.previousElementType),
      )}
      href={CorequeryUrls.service(
        props.data.sourceId,
        props.data.intrasourceId,
        0,
      )}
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
