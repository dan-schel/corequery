import type { DynamicPageData } from "@/web/components/dynamic-page/types";
import { DynamicPageElementList } from "@/web/components/dynamic-page/DynamicPageElementList";
import { Page } from "@/web/components/page/Page";
import { useSimpleHeaders } from "@/web/components/page/header/use-simple-headers";
import { CorequeryUrls } from "@/web/pages/corequery-urls";

type DynamicPageProps = {
  class?: string;
  data: DynamicPageData;
};

export function DynamicPage(props: DynamicPageProps) {
  return (
    <Page
      class={props.class}
      {...useSimpleHeaders({
        title: props.data?.title,
        back: {
          href: CorequeryUrls.home,
          text: "Home",
        },
      })}
    >
      <DynamicPageElementList
        class="px-4 py-8"
        data={props.data.content}
        previousElementType="nothing"
      />
    </Page>
  );
}
