import type {
  DepartureFilterFunctionBuilder,
  DepartureFilterFunctionBuilderResult,
} from "@/server/data/departure-filters/types.js";

// What a `DepartureFilterFunctionBuilder` should return when it doesn't know
// how to handle the clause it was given. The filter will be ineffective (all
// departures will pass through), and the departures API will instruct the
// frontend to remove this clause from the expression.
export const unrecognisedFilter: DepartureFilterFunctionBuilderResult = {
  func: () => true,
  amendedClause: null,
};

// Used for the built in departure filters. (They need to support any value of
// `CustomContextType`.)
export type GenericDepartureFilterFunctionBuilder = <CustomContextType>(
  ...args: Parameters<DepartureFilterFunctionBuilder<CustomContextType>>
) => ReturnType<DepartureFilterFunctionBuilder<CustomContextType>>;
