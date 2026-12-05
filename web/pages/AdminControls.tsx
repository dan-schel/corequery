import { Button } from "@/web/components/button/Button";
import { Column } from "@/web/components/core/Column";
import { TextBlock } from "@/web/components/core/TextBlock";
import { Page } from "@/web/components/page/Page";
import { useSimpleHeaders } from "@/web/components/page/header/use-simple-headers";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";
import { CorequeryUrls } from "@/web/pages/corequery-urls";

export default function AdminControls() {
  const { foda } = useFoundationalData();

  return (
    <Page {...useSimpleHeaders({ title: "Admin controls" })}>
      <Column class="px-4 py-8 gap-8">
        <TextBlock style="subtitle">Service source debug pages</TextBlock>
        <Column class="gap-4">
          {foda.serviceSources.map((s) => (
            <Button
              class="self-start"
              key={s.sourceId}
              text={s.name}
              href={CorequeryUrls.serviceSourceDebug(s.sourceId, "home")}
            />
          ))}
        </Column>
      </Column>
    </Page>
  );
}
