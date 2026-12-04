import z from "zod";

export const valueStyleSchema = z.enum([
  "text",
  "code",
  "info-pill",
  "error-pill",
  "warning-pill",
  "success-pill",
]);

const unknownDynamicPageContentSchema = z.object({
  type: z
    .string()
    .refine((x): boolean => !isUnderstoodDynamicPageContentType(x)),
});

export const understoodDynamicPageElementSchema = z.union([
  z.object({
    type: z.literal("paragraph"),
    text: z.string(),
  }),
  z.object({
    type: z.literal("link"),
    text: z.string(),
    systemPath: z.string(),
  }),
  z.object({
    type: z.literal("field"),
    key: z.string(),
    value: z.string(),
    valueStyle: valueStyleSchema.optional(),
    systemPath: z.string().nullable().optional(),
  }),
]);

const dynamicPageElementSchema = z.union([
  understoodDynamicPageElementSchema,
  unknownDynamicPageContentSchema,
]);

const understoodDynamicPageStructureSchema = z.union([
  z.union([
    z.object({
      type: z.literal("accordion"),
      sections: z
        .object({
          title: z.string(),
          value: z.string().nullable().optional(),
          valueStyle: valueStyleSchema.optional(),
          content: dynamicPageElementSchema.array().readonly(),
        })
        .array()
        .readonly(),
    }),
  ]),
  understoodDynamicPageElementSchema,
]);

const dynamicPageStructureSchema = z.union([
  understoodDynamicPageStructureSchema,
  unknownDynamicPageContentSchema,
]);

const understoodDynamicPageSectionSchema = z.union([
  z.union([
    z.object({
      type: z.literal("section"),
      title: z.string(),
      content: dynamicPageStructureSchema.array().readonly(),
    }),
  ]),
  understoodDynamicPageStructureSchema,
]);

const dynamicPageSectionSchema = z.union([
  understoodDynamicPageSectionSchema,
  unknownDynamicPageContentSchema,
]);

type UnderstoodDynamicPageContentType = z.output<
  typeof understoodDynamicPageSectionSchema
>["type"];

const understoodDynamicPageContentTypeMap: Record<
  UnderstoodDynamicPageContentType,
  true
> = {
  section: true,
  accordion: true,
  paragraph: true,
  link: true,
  field: true,
};

export function isUnderstoodDynamicPageContentType(
  type: string,
): type is UnderstoodDynamicPageContentType {
  // Unlike `in`, `Object.hasOwn` doesn't match inherited keys like `toString`.
  return Object.hasOwn(understoodDynamicPageContentTypeMap, type);
}

export const dynamicPageSchema = z.object({
  title: z.string(),
  backSystemPath: z.string().nullable(),
  content: dynamicPageSectionSchema.array().readonly(),
});
