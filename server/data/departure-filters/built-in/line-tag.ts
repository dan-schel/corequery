import {
  unrecognisedFilter,
  type GenericDepartureFilterFunctionBuilder,
} from "@/server/data/departure-filters/helpers.js";
import { type DepartureFilterFunction } from "@/server/data/departure-filters/types.js";
import type { DepartureFilterExpressionClause } from "@/shared/data/departure-filters/departure-filter-expression-clause.js";
import { parseIntThrow } from "@dan-schel/js-utils";

export const filterFunctionBuilder: GenericDepartureFilterFunctionBuilder = (
  app,
  stopId,
  clause: DepartureFilterExpressionClause,
) => {
  if (clause.isValueless()) return unrecognisedFilter;

  const stop = app.stops.require(stopId);
  const groupItems = stop.departureFilters.getValidItemsList(clause.key);
  const validValues = clause.values.filter((x) => groupItems.includes(x));

  const lineTags = validValues.map(parseIntThrow);
  if (lineTags.length === 0) return unrecognisedFilter;

  const eligibleLines = app.lines
    .filter((x) => lineTags.some((y) => x.tags.has(y)))
    .map((x) => x.id);

  const func: DepartureFilterFunction = (departure) => {
    return eligibleLines.some((id) => departure.lineIds.includes(id));
  };

  const amendedClause = clause.withValuesOrThrow(validValues);

  return { func: func, amendedClause: amendedClause };
};
