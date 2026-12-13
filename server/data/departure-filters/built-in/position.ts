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

  // TODO: Use a similar trick as outlined in the line filter TODO to validate
  // the clause values properly.

  const positionIds = clause.values.map(parseIntNull).filter(nonNull);
  if (positionIds.length === 0) return unrecognisedFilter;

  const func: DepartureFilterFunction = (departure) => {
    return positionIds.some((x) => departure.movement.currentPositionId === x);
  };

  const amendedClause = clause.withValuesOrThrow(
    positionIds.map((x) => x.toFixed()),
  );

  return { func: func, amendedClause: amendedClause };
};
