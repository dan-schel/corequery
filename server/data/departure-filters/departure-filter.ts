import type { Corequery } from "@/server/corequery.js";
import type { DepartureFilterFunction } from "@/server/data/departure-filters/types.js";
import type { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression.js";

type CompilationResult = {
  readonly func: DepartureFilterFunction;
  readonly amendedExpression: DepartureFilterExpression;
};

export class DepartureFilter {
  constructor(readonly expression: DepartureFilterExpression) {}

  compile<CustomContextType>(
    app: Corequery<CustomContextType>,
    stopId: number,
  ): CompilationResult {
    const filters = app.stops.require(stopId).departureFilters;

    // TODO: Take the whole expression, and fetch the functions for each clause,
    // form the amended clauses into an amended expression, etc.
  }
}
