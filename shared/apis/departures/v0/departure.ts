import z from "zod";

export const departureSchema = z.object({
  sourceId: z.string(),
  intrasourceId: z.string(),

  primaryDestinationText: z.string(),
  secondaryDestinationText: z.string().nullable(),

  lineIds: z.number().array().readonly(),
  color: z
    .object({
      lightModeHexCode: z.string(),
      darkModeHexCode: z.string(),
    })
    .nullable(),

  isCancelled: z.boolean(),

  movement: z.object({
    // So that it can link to a service page.
    index: z.number(),

    position: z
      .object({
        id: z.number(),
        confidence: z.enum(["high", "low"]),
      })
      .nullable(),

    // "time" not "departureTime", as for arrivals it'll be the arrival time.
    timeType: z.enum([
      "scheduled-time",
      "provided-live-time",
      "interpolated-live-time",
    ]),
    time: z.string(),
    formerTime: z.string().nullable(),

    picksUp: z.boolean(),
  }),

  originStopId: z.number(),
  vehicleMovementsOfInterest: z
    .object({
      stopId: z.number(),
      isServicing: z.boolean(),
    })
    .array(),
});
