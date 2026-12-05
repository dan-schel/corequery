import type { SERVICE_SOURCE_DEBUG_PAGE_V1 } from "@/shared/apis";
import type { UnderstoodDynamicPageContentType } from "@/shared/apis/service-source-debug-page/v1/dynamic-page";
import type { ClientFodaSyncedResultOf } from "@/web/hooks/api/types";

type ApiResponse = ClientFodaSyncedResultOf<
  typeof SERVICE_SOURCE_DEBUG_PAGE_V1
>;

export type DynamicPageData = NonNullable<ApiResponse["dynamicPage"]>;

export type DynamicPageElementData = NonNullable<
  DynamicPageData["content"]
>[number];

export type DynamicPageAccordionData = Extract<
  DynamicPageElementData,
  { type: "accordion" }
>;

export type DynamicPageButtonData = Extract<
  DynamicPageElementData,
  { type: "button" }
>;

export type DynamicPageCodeBlockData = Extract<
  DynamicPageElementData,
  { type: "code-block" }
>;

export type DynamicPageFieldTableData = Extract<
  DynamicPageElementData,
  { type: "field-table" }
>;

export type DynamicPageParagraphData = Extract<
  DynamicPageElementData,
  { type: "paragraph" }
>;

export type DynamicPageSectionData = Extract<
  DynamicPageElementData,
  { type: "section" }
>;

export type DynamicPageLinkData = DynamicPageButtonData["link"];

export type DynamicPageFieldValueStyle = NonNullable<
  DynamicPageFieldTableData["fields"][number]["valueStyle"]
>;

export type PreviousElementType =
  UnderstoodDynamicPageContentType | "unknown" | "nothing";
