import { buildZodTransform, createSchemaHelpers } from "@dan-schel/js-utils";
import z from "zod";

export const { intStringSchema, booleanStringSchema } = createSchemaHelpers(z);

export const plainDateTimeSchema = z
  .string()
  .transform(buildZodTransform((value) => Temporal.PlainDateTime.from(value)));
