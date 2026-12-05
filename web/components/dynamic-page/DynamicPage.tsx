import type { DynamicPageData } from "@/web/components/dynamic-page/types";
import { DynamicPageElementList } from "@/web/components/dynamic-page/DynamicPageElementList";
import { Page } from "@/web/components/page/Page";
import { useSimpleHeaders } from "@/web/components/page/header/use-simple-headers";
import { CorequeryUrls } from "@/web/pages/corequery-urls";
import { dynamicPageSystemContext } from "@/web/components/dynamic-page/use-dynamic-page-system";
import { useMemo } from "preact/hooks";

type DynamicPageProps = {
  class?: string;
  data: DynamicPageData;
  createHref: (systemPath: string) => string;
};

export function DynamicPage(props: DynamicPageProps) {
  const { Provider } = dynamicPageSystemContext;

  const contextValue = useMemo(
    () => ({
      createHref: props.createHref,
    }),
    [props.createHref],
  );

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
      <Provider value={contextValue}>
        <DynamicPageElementList
          class="px-4 py-8"
          data={props.data.content}
          previousElementType="nothing"
        />
      </Provider>
    </Page>
  );
}
