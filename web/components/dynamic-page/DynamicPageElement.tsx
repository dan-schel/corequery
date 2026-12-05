import type {
  DynamicPageElementData,
  PreviousElementType,
} from "@/web/components/dynamic-page/types";
import { isUnderstoodDynamicPageElement } from "@/shared/apis/service-source-debug-page/v1/dynamic-page";
import { DynamicPageAccordion } from "@/web/components/dynamic-page/DynamicPageAccordion";
import { DynamicPageButton } from "@/web/components/dynamic-page/DynamicPageButton";
import { DynamicPageFieldTable } from "@/web/components/dynamic-page/DynamicPageFieldTable";
import { DynamicPageParagraph } from "@/web/components/dynamic-page/DynamicPageParagraph";
import { DynamicPageSection } from "@/web/components/dynamic-page/DynamicPageSection";
import { DynamicPageServiceButton } from "@/web/components/dynamic-page/DynamicPageServiceButton";
import { Alert } from "@/web/components/Alert";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Column } from "@/web/components/core/Column";
import { useStaticData } from "@/web/hooks/use-static-data";
import { LinkText } from "@/web/components/core/LinkText";
import { CorequeryUrls } from "@/web/pages/corequery-urls";
import { assertNever } from "@dan-schel/js-utils";

type DynamicPageElementProps = {
  class?: string;
  data: DynamicPageElementData;
  previousElementType: PreviousElementType;
};

export function DynamicPageElement(props: DynamicPageElementProps) {
  const { appName } = useStaticData();

  if (isUnderstoodDynamicPageElement(props.data)) {
    if (props.data.type === "accordion") {
      return (
        <DynamicPageAccordion
          class={props.class}
          data={props.data}
          previousElementType={props.previousElementType}
        />
      );
    } else if (props.data.type === "button") {
      return (
        <DynamicPageButton
          class={props.class}
          data={props.data}
          previousElementType={props.previousElementType}
        />
      );
    } else if (props.data.type === "field-table") {
      return (
        <DynamicPageFieldTable
          class={props.class}
          data={props.data}
          previousElementType={props.previousElementType}
        />
      );
    } else if (props.data.type === "paragraph") {
      return (
        <DynamicPageParagraph
          class={props.class}
          data={props.data}
          previousElementType={props.previousElementType}
        />
      );
    } else if (props.data.type === "section") {
      return (
        <DynamicPageSection
          class={props.class}
          data={props.data}
          previousElementType={props.previousElementType}
        />
      );
    } else if (props.data.type === "service-button") {
      return (
        <DynamicPageServiceButton
          class={props.class}
          data={props.data}
          previousElementType={props.previousElementType}
        />
      );
    } else {
      assertNever(props.data);
    }
  }

  return (
    <Alert type="warning">
      <Column class="gap-6">
        <TextBlock>
          The content which is attempting to display here requires a newer
          version of {appName} to be able to view.
        </TextBlock>
        <TextBlock style="strong">
          <LinkText href={CorequeryUrls.debug}>Help me update</LinkText>
        </TextBlock>
      </Column>
    </Alert>
  );
}
