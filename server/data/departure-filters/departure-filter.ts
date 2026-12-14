import type { Corequery } from "@/server/corequery.js";
import { unrecognisedFilter } from "@/server/data/departure-filters/helpers.js";
import type { DepartureFilterFunction } from "@/server/data/departure-filters/types.js";
import { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression.js";
import { nonNull } from "@dan-schel/js-utils";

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

    const builders = this.expression.clauses.map((c) => {
      const filterFunctionBuilder = filters.getFilterFunctionBuilder(c.key);
      return filterFunctionBuilder?.(app, stopId, c) ?? unrecognisedFilter;
    });

    const func: DepartureFilterFunction = (d) =>
      builders.every((b) => b.func(d));

    const amendedExpression = DepartureFilterExpression.createOrThrow(
      builders.map((b) => b.amendedClause).filter(nonNull),
    );

    return { func, amendedExpression };
  }
}
