import { Button } from "@/web/components/button/Button";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Page } from "@/web/components/page/Page";
import { useSimpleHeaders } from "@/web/components/page/header/use-simple-headers";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import { CorequeryUrls } from "@/web/pages/corequery-urls";
import { nonNull } from "@dan-schel/js-utils";
import { useMemo } from "preact/hooks";

export default function AdminControls() {
  const { foda } = useFoundationalData();

  const debugPages = useMemo(
    () =>
      foda.serviceSources
        .map((s) => {
          if (s.debugPageSystemPath == null) return null;

          return {
            sourceId: s.sourceId,
            name: s.name,

            // Now no longer `string | null`, it's just `string`.
            debugPageSystemPath: s.debugPageSystemPath,
          };
        })
        .filter(nonNull),
    [foda.serviceSources],
  );

  return (
    <Page {...useSimpleHeaders({ title: "Admin controls" })}>
      <Column class="px-4 py-8 gap-8">
        <TextBlock style="subtitle">Service source debug pages</TextBlock>
        <Column class="gap-4">
          {debugPages.map((s) => (
            <Button
              class="self-start"
              key={s.sourceId}
              text={s.name}
              href={CorequeryUrls.serviceSourceDebug(
                s.sourceId,
                s.debugPageSystemPath,
              )}
            />
          ))}
          {debugPages.length === 0 && (
            <TextBlock>No service sources have a debug page.</TextBlock>
          )}
        </Column>
      </Column>
    </Page>
  );
}
