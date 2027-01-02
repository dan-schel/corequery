import { useLocation, useRoute } from "preact-iso";
import { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";
import { booleanStringSchema, plainDateTimeSchema } from "@/shared/zod";
import z from "zod";
import { buildZodTransform } from "@dan-schel/js-utils";

const routeSchema = z.object({
  query: z.object({
    time: plainDateTimeSchema.optional(),

    filter: z
      .string()
      .transform(buildZodTransform((x) => DepartureFilterExpression.parse(x)))
      .optional(),

    singleList: booleanStringSchema.optional(),
  }),
});

type StopQueryParam = "time" | "filter" | "singleList";

export function useStopQueryState() {
  const rawRoute = useRoute();
  const { query } = routeSchema.parse(rawRoute);
  const { route } = useLocation();

  const selectedTime = query.time ?? null;
  const selectedFilter = query.filter ?? DepartureFilterExpression.DEFAULT;
  const preferSingleList = query.singleList ?? false;

  function updateQuery(params: Partial<Record<StopQueryParam, string | null>>) {
    const url = new URL(window.location.href);

    for (const [key, value] of Object.entries(params)) {
      if (value == null) {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, value);
      }
    }

    route(`${url.pathname}${url.search}${url.hash}`, true);
  }

  function setSelectedTime(time: Temporal.PlainDateTime | null) {
    updateQuery({ time: time?.toString() ?? null });
  }

  function setSelectedFilter(filter: DepartureFilterExpression) {
    const value = filter.asString();
    const defaultValue = DepartureFilterExpression.DEFAULT.asString();

    updateQuery({ filter: value === defaultValue ? null : value });
  }

  function setPreferSingleList(value: boolean) {
    updateQuery({ singleList: value ? "true" : null });
  }

  return {
    selectedTime,
    setSelectedTime,
    selectedFilter,
    setSelectedFilter,
    preferSingleList,
    setPreferSingleList,
  };
}
