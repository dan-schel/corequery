import {
  unrecognisedFilter,
  type GenericDepartureFilterFunctionBuilder,
} from "@/server/data/departure-filters/helpers.js";
import { type DepartureFilterFunction } from "@/server/data/departure-filters/types.js";
import type { DepartureFilterExpressionClause } from "@/shared/data/departure-filters/departure-filter-expression-clause.js";

export const filterFunctionBuilder: GenericDepartureFilterFunctionBuilder = (
  app,
  stopId,
  clause: DepartureFilterExpressionClause,
) => {
  if (!clause.isValueless()) return unrecognisedFilter;

  const func: DepartureFilterFunction = (departure) => {
    // I'm including `departure.movement.type !== "regular"` so that arrivals
    // aren't considered "drop off only" departures.
    //
    // Even though every arrival is technically "drop off only" (the ones that
    // continue are dropped anyway!), it'd be if you toggled "Show arrivals" but
    // nothing happens unless you ALSO toggle "Show drop off only services".
    return departure.movement.picksUp || departure.movement.type !== "regular";
  };

  return { func: func, amendedClause: clause };
};
