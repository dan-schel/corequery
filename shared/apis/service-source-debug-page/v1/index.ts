import z from "zod";
import type { Api } from "@/shared/apis/types.js";
import { dynamicPageSchema } from "@/shared/apis/service-source-debug-page/v1/dynamic-page.js";

// TODO: When we lock this API behind admin authentication, that'll be a breaking change (new version).

const argsSchema = z.object({
  sourceId: z.string(),
  systemPath: z.string().nullable(),
});

const resultSchema = z.object({
  dynamicPage: dynamicPageSchema.nullable(),
});

export const api: Api<typeof argsSchema, typeof resultSchema> = {
  path: "/service-source-debug-page/v1",
  argsSchema,
  resultSchema,
};
