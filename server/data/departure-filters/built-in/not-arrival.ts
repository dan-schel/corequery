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
    return departure.movement.type !== "terminating";
  };

  return { func: func, amendedClause: clause };
};
