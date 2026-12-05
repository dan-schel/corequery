import type {
  DynamicPageElementData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { isUnderstoodDynamicPageElement } from "@/shared/apis/service-source-debug-page/v1/dynamic-page";
import { isUnderstoodDynamicPageLink } from "@/shared/apis/service-source-debug-page/v1/dynamic-page-link";
import { itsOk } from "@dan-schel/js-utils";
import { DynamicPageElement } from "@/web/components/dynamic-page/DynamicPageElement";
import { Column } from "@/web/components/core/Column";
import clsx from "clsx";

type DynamicPageElementListProps = {
  class?: string;
  data: readonly DynamicPageElementData[];
  previousElementType: PreviousElementType;
};

export function DynamicPageElementList(props: DynamicPageElementListProps) {
  return (
    <Column class={clsx(props.class)}>
      {props.data.map((element, index) => {
        const previousElementType =
          getPreviousElementType(props.data, index) ??
          props.previousElementType;

        // If this element isn't understood, and neither was the previous one,
        // skip rendering this one. There's no point showing the "please update
        // your app to see this" banner twice in a row.
        if (
          getElementType(element) === "unknown" &&
          previousElementType === "unknown"
        ) {
          return null;
        }

        return (
          <DynamicPageElement
            key={index}
            data={element}
            previousElementType={previousElementType}
          />
        );
      })}
    </Column>
  );
}

function getPreviousElementType(
  data: readonly DynamicPageElementData[],
  index: number,
): PreviousElementType | null {
  // Not "nothing", rather it'll be whatever the parent's previous element type
  // was.
  if (index === 0) return null;

  const prev = itsOk(data[index - 1]);
  return getElementType(prev);
}

function getElementType(element: DynamicPageElementData): PreviousElementType {
  if (!isUnderstoodDynamicPageElement(element)) return "unknown";

  // Buttons defer to the unknown element alert if their link isn't understood,
  // just like an unrecognized element type would.
  if (element.type === "button" && !isUnderstoodDynamicPageLink(element.link)) {
    return "unknown";
  }

  return element.type;
}
