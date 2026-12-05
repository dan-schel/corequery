import type { DynamicPageElementData } from "@/web/components/dynamic-page/types";
import { isUnderstoodDynamicPageElement } from "@/shared/apis/service-source-debug-page/v1/dynamic-page";
import { itsOk } from "@dan-schel/js-utils";
import { DynamicPageElement } from "@/web/components/dynamic-page/DynamicPageElement";
import { Column } from "@/web/components/core/Column";
import clsx from "clsx";

type DynamicPageElementListProps = {
  class?: string;
  data: readonly DynamicPageElementData[];
};

export function DynamicPageElementList(props: DynamicPageElementListProps) {
  return (
    <Column class={clsx(props.class, "gap-8")}>
      {props.data.map((element, index) => {
        if (isUnderstoodDynamicPageElement(element) || index === 0) {
          return <DynamicPageElement key={index} data={element} />;
        }

        // If this element isn't understood, and neither was the previous one,
        // skip rendering this one. There's no point showing the "please update
        // your app to see this" banner twice in a row.
        const prev = itsOk(props.data[index - 1]);
        if (!isUnderstoodDynamicPageElement(prev)) return null;

        return <DynamicPageElement key={index} data={element} />;
      })}
    </Column>
  );
}
