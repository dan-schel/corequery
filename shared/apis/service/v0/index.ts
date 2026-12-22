import z from "zod";
import type { Api } from "@/shared/apis/types.js";
import { createFodaSyncedResultSchema } from "@/shared/apis/foda-synced-result.js";

// NOTE: This is a "v0" API, i.e. its not intended to be used by anyone except
// me, during the "beta" phase. When we switch to "v1" it'll break compatibility
// with frontends that only understand the v0 API, and that's A-OK.

const argsSchema = z.object({
  sourceId: z.string(),
  intrasourceId: z.string(),
});

const timeSchema = z.object({
  timeType: z.enum([
    "scheduled-time",
    "provided-live-time",
    "interpolated-live-time",
  ]),
  time: z.string(),
  formerTime: z.string().nullable(),
});

const resultSchema = createFodaSyncedResultSchema(
  z.object({
    service: z
      .object({
        sourceId: z.string(),
        intrasourceId: z.string(),

        primaryDestinationText: z.string(),

        lineIds: z.number().array().readonly(),
        color: z
          .object({
            lightModeHexCode: z.string(),
            darkModeHexCode: z.string(),
          })
          .nullable(),

        isCancelled: z.boolean(),

        movements: z
          .object({
            type: z.enum(["originating", "regular", "terminating", "passing"]),
            stopId: z.number(),
            position: z
              .object({
                id: z.number(),
                confidence: z.enum(["high", "low"]),
              })
              .nullable(),
            arrival: timeSchema.nullable(),
            departure: timeSchema.nullable(),
            picksUp: z.boolean(),
            dropsOff: z.boolean(),
          })
          .array()
          .readonly(),

        debugPageSystemPath: z.string().nullable(),
      })
      .nullable(),
  }),
);

export const api: Api<typeof argsSchema, typeof resultSchema> = {
  path: "/service/v0",
  argsSchema,
  resultSchema,
};
