import {
  unrecognisedFilter,
  type GenericDepartureFilterFunctionBuilder,
} from "@/server/data/departure-filters/helpers.js";
import { type DepartureFilterFunction } from "@/server/data/departure-filters/types.js";
import type { DepartureFilterExpressionClause } from "@/shared/data/departure-filters/departure-filter-expression-clause.js";
import { nonNull, parseIntNull } from "@dan-schel/js-utils";

export const filterFunctionBuilder: GenericDepartureFilterFunctionBuilder = (
  app,
  stopId,
  clause: DepartureFilterExpressionClause,
) => {
  if (clause.isValueless()) return unrecognisedFilter;

  // TODO: Check the list of lineIds are valid for this stop's departure
  // filters. (You can use `clause.key` to retrieve the filter items.)
  //
  // const group = app.stops.require(stopId).departureFilters.requireGroup(key);
  // const lineIds = clause.values.filter((x) => group.hasValue(x)).map(parseIntThrow);
  //
  // By filtering the clause values against the group, you can then safely
  // assume from that point onwards that the clause values are numbers and use
  // `parseIntThrow`, etc.

  const lineIds = clause.values.map(parseIntNull).filter(nonNull);
  if (lineIds.length === 0) return unrecognisedFilter;

  const func: DepartureFilterFunction = (departure) => {
    return lineIds.some((x) => departure.lineIds.includes(x));
  };

  const amendedClause = clause.withValuesOrThrow(
    lineIds.map((x) => x.toFixed()),
  );

  return { func: func, amendedClause: amendedClause };
};
