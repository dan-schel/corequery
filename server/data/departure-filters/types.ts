import type { Corequery } from "@/server/corequery.js";
import type { LightweightDeparture } from "@/server/data/service/service-source.js";
import type { DepartureFilterExpressionClause } from "@/shared/data/departure-filters/departure-filter-expression-clause.js";

export type DepartureFilterFunctionBuilder<CustomContextType> = (
  app: Corequery<CustomContextType>,
  stopId: number,
  clause: DepartureFilterExpressionClause,
) => DepartureFilterFunctionBuilderResult;

export type DepartureFilterFunctionBuilderResult = {
  func: DepartureFilterFunction;

  // Set to `null` to remove the clause entirely.
  amendedClause: DepartureFilterExpressionClause | null;
};

export type DepartureFilterFunction = (
  departure: LightweightDeparture,
) => boolean;
