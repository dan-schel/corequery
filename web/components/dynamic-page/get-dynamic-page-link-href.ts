import { isUnderstoodDynamicPageLink } from "@/shared/apis/service-source-debug-page/v1/dynamic-page-link";
import type { DynamicPageLinkData } from "@/web/components/dynamic-page/types";
import { CorequeryUrls } from "@/web/pages/corequery-urls";
import { assertNever } from "@dan-schel/js-utils";

export function getDynamicPageLinkHref(
  link: DynamicPageLinkData,
  createHref: (systemPath: string) => string,
): string | null {
  if (!isUnderstoodDynamicPageLink(link)) return null;

  if (link.type === "system-path") {
    return createHref(link.systemPath);
  } else if (link.type === "service") {
    return CorequeryUrls.service(link.sourceId, link.intrasourceId, 0);
  } else {
    return assertNever(link);
  }
}
