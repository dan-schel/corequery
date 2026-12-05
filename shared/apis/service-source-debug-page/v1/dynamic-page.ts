import z from "zod";
import { anyDynamicPageLinkSchema } from "@/shared/apis/service-source-debug-page/v1/dynamic-page-link.js";

const valueStyleSchema = z.enum([
  "text",
  "code",
  "info-pill",
  "error-pill",
  "warning-pill",
  "success-pill",
]);

const accordionSectionSchema = z.object({
  type: z.literal("accordion"),
  sections: z
    .object({
      title: z.string(),

      get content() {
        return anyDynamicPageElementSchema.array().readonly();
      },

      value: z.string().nullable().optional(),
      valueStyle: valueStyleSchema.optional(),
    })
    .array()
    .readonly(),
});

const buttonSchema = z.object({
  type: z.literal("button"),
  text: z.string(),
  link: anyDynamicPageLinkSchema,
});

const codeBlockSchema = z.object({
  type: z.literal("code-block"),
  text: z.string(),
});

const fieldTableSchema = z.object({
  type: z.literal("field-table"),
  fields: z
    .object({
      key: z.string(),
      value: z.string(),
      valueStyle: valueStyleSchema.optional(),
      link: anyDynamicPageLinkSchema.nullable().optional(),
    })
    .array()
    .readonly(),
});

const paragraphSchema = z.object({
  type: z.literal("paragraph"),
  text: z.string(),
  isMarkdown: z.boolean().optional(),
});

const sectionSchema = z.object({
  type: z.literal("section"),
  title: z.string(),

  get content() {
    return anyDynamicPageElementSchema.array().readonly();
  },
});

export const dynamicPageElementSchema = z.union([
  accordionSectionSchema,
  buttonSchema,
  codeBlockSchema,
  fieldTableSchema,
  paragraphSchema,
  sectionSchema,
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

export type UnderstoodDynamicPageContentType = z.output<
  typeof dynamicPageElementSchema
>["type"];

const understoodDynamicPageContentTypeMap: Record<
  UnderstoodDynamicPageContentType,
  true
> = {
  "accordion": true,
  "button": true,
  "code-block": true,
  "field-table": true,
  "paragraph": true,
  "section": true,
};

export function isUnderstoodDynamicPageElement(
  data: z.output<typeof anyDynamicPageElementSchema>,
): data is z.output<typeof dynamicPageElementSchema> {
  return isUnderstoodDynamicPageContentType(data.type);
}

function isUnderstoodDynamicPageContentType(
  type: string,
): type is UnderstoodDynamicPageContentType {
  // Unlike `in`, `Object.hasOwn` doesn't match inherited keys like `toString`.
  return Object.hasOwn(understoodDynamicPageContentTypeMap, type);
}

export const dynamicPageSchema = z.object({
  title: z.string(),
  content: anyDynamicPageElementSchema.array().readonly(),
});
