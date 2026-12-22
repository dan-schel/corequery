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

  // Usually `stop.departureFilters.positions` is essentially what we're trying
  // to filter against, but given that this filter function builder is available
  // for custom filters to use, we can't assume its only ever used in the
  // context of the automatic positions filter.
  const groupItems = stop.departureFilters.getValidItemsList(clause.key);
  const validValues = clause.values.filter((x) => groupItems.includes(x));

  const positionIds = validValues.map(parseIntThrow);
  if (positionIds.length === 0) return unrecognisedFilter;

  const func: DepartureFilterFunction = (departure) => {
    const position = departure.movement.currentPosition;
    if (position == null) return false;

    return positionIds.includes(position.id);
  };

  const amendedClause = clause.withValues(validValues);

  return { func: func, amendedClause: amendedClause };
};
