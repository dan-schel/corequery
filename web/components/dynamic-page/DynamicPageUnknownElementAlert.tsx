import clsx from "clsx";
import { Alert } from "@/web/components/Alert";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";
import { useStaticData } from "@/web/hooks/use-static-data";
import type { PreviousElementType } from "@/web/components/dynamic-page/types";
import { CorequeryUrls } from "@/web/pages/corequery-urls";
import { LinkText } from "@/web/components/core/LinkText";

type DynamicPageUnknownElementAlertProps = {
  class?: string;
  previousElementType: PreviousElementType;
};

export function DynamicPageUnknownElementAlert(
  props: DynamicPageUnknownElementAlertProps,
) {
  const { appName } = useStaticData();

  return (
    <Alert
      class={clsx(props.class, {
        "mt-8": props.previousElementType !== "nothing",
      })}
      type="warning"
    >
      <Column class="gap-6">
        <TextBlock>
          The content which is attempting to display here requires a newer
          version of {appName} to be able to view.
        </TextBlock>
        <TextBlock style="strong">
          <LinkText href={CorequeryUrls.debug} style="uncolored">
            Help me update
          </LinkText>
        </TextBlock>
      </Column>
    </Alert>
  );
}
