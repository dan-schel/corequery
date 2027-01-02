import { useLocation, useRoute } from "preact-iso";
import { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";
import { booleanStringSchema, plainDateTimeSchema } from "@/shared/zod";
import z from "zod";

const routeSchema = z.object({
  query: z.object({
    // Using .catch here so that an invalid time doesn't break the parsing of
    // the other parameters, and it won't get the page stuck (given that the
    // url params ARE the state itself).
    //
    // Without this, if the `time` was invalid you wouldn't even be able to set
    // any filters at all (because despite putting the new filters in the URL,
    // the query wouldn't parse, and so the `selectedFilter` var would never
    // change). The user would have to interact with the time controls to clear
    // the broken value, and THEN they could set filters (not intuitive at all,
    // and a refresh wouldn't fix it).
    time: plainDateTimeSchema.optional().catch(undefined),

    // `DepartureFilterExpression.parse(x)` doesn't throw, so the `.catch`
    // probably has no effect in this case, but it can't hurt.
    filter: z
      .string()
      .transform((x) => DepartureFilterExpression.parse(x))
      .optional()
      .catch(undefined),

    singleList: booleanStringSchema.optional().catch(undefined),
  }),
});

type StopQueryParam = "time" | "filter" | "singleList";

export function useUrlSyncedDepartureControls() {
  const rawRoute = useRoute();
  const query = routeSchema.safeParse(rawRoute).data?.query;
  const { route } = useLocation();

  const selectedTime = query?.time ?? null;
  const selectedFilter = query?.filter ?? DepartureFilterExpression.DEFAULT;
  const preferSingleList = query?.singleList ?? false;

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
