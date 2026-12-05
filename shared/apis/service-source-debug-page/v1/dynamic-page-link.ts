import z from "zod";

const dynamicPageLinkSchema = z.union([
  z.object({
    type: z.literal("system-path"),
    systemPath: z.string(),
  }),
  z.object({
    type: z.literal("service"),
    sourceId: z.string(),
    intrasourceId: z.string(),
  }),
]);

export const anyDynamicPageLinkSchema = z.union([
  dynamicPageLinkSchema,
  z.object({
    type: z.string().refine((x) => !isUnderstoodDynamicPageLinkType(x)),
  }),
]);

type UnderstoodDynamicPageLinkType = z.output<
  typeof dynamicPageLinkSchema
>["type"];

const understoodDynamicPageLinkTypeMap: Record<
  UnderstoodDynamicPageLinkType,
  true
> = {
  "system-path": true,
  "service": true,
};

export function isUnderstoodDynamicPageLink(
  data: z.output<typeof anyDynamicPageLinkSchema>,
): data is z.output<typeof dynamicPageLinkSchema> {
  return isUnderstoodDynamicPageLinkType(data.type);
}

function isUnderstoodDynamicPageLinkType(
  type: string,
): type is UnderstoodDynamicPageLinkType {
  return Object.hasOwn(understoodDynamicPageLinkTypeMap, type);
}
