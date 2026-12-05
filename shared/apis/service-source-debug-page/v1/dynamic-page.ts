import z from "zod";

export const valueStyleSchema = z.enum([
  "text",
  "code",
  "info-pill",
  "error-pill",
  "warning-pill",
  "success-pill",
]);

export const paragraphSchema = z.object({
  type: z.literal("paragraph"),
  text: z.string(),
});

export const buttonSchema = z.object({
  type: z.literal("button"),
  text: z.string(),
  systemPath: z.string(),
});

export const serviceButtonSchema = z.object({
  type: z.literal("service-button"),
  text: z.string(),
  intrasourceId: z.string(),
});

export const fieldSchema = z.object({
  type: z.literal("field"),
  key: z.string(),
  value: z.string(),
  valueStyle: valueStyleSchema.optional(),
  systemPath: z.string().nullable().optional(),
});

export const sectionSchema = z.object({
  type: z.literal("section"),
  title: z.string(),

  get content() {
    return anyDynamicPageElementSchema.array().readonly();
  },
});

export const accordionSectionSchema = z.object({
  type: z.literal("accordion"),
  title: z.string(),

  get content() {
    return anyDynamicPageElementSchema.array().readonly();
  },

  value: z.string().nullable().optional(),
  valueStyle: valueStyleSchema.optional(),
});

export const dynamicPageElementSchema = z.union([
  paragraphSchema,
  buttonSchema,
  serviceButtonSchema,
  fieldSchema,
  sectionSchema,
  accordionSectionSchema,
]);

const anyDynamicPageElementSchema = z.union([
  dynamicPageElementSchema,

  // Allows for future element types, without a breaking change. When this case
  // is hit, the frontend, which doesn't understand this new element type, will
  // display as many elements as it can, and show an alert in place of the
  // unknown element to encourage the user to update their frontend version.
  z.object({
    type: z
      .string()
      .refine((x): boolean => !isUnderstoodDynamicPageContentType(x)),
  }),
]);

type UnderstoodDynamicPageContentType = z.output<
  typeof dynamicPageElementSchema
>["type"];

const understoodDynamicPageContentTypeMap: Record<
  UnderstoodDynamicPageContentType,
  true
> = {
  "paragraph": true,
  "button": true,
  "service-button": true,
  "field": true,
  "section": true,
  "accordion": true,
};

export function isUnderstoodDynamicPageElement(
  data: z.output<typeof anyDynamicPageElementSchema>,
): data is z.output<typeof dynamicPageElementSchema> {
  return isUnderstoodDynamicPageContentType(data.type);
}

export function isUnderstoodDynamicPageContentType(
  type: string,
): type is UnderstoodDynamicPageContentType {
  // Unlike `in`, `Object.hasOwn` doesn't match inherited keys like `toString`.
  return Object.hasOwn(understoodDynamicPageContentTypeMap, type);
}

export const dynamicPageSchema = z.object({
  title: z.string(),
  backSystemPath: z.string().nullable(),
  content: anyDynamicPageElementSchema.array().readonly(),
});
