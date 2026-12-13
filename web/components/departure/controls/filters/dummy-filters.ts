import { CorequeryFilters } from "@/shared/data/corequery-filters";

// TODO: Where should these go?
export const noArrivalsFilterExpression = CorequeryFilters.not(
  CorequeryFilters.arr,
);
export const notDropOffOnlyFilterExpression = CorequeryFilters.not(
  CorequeryFilters.doo,
);
export const defaultFilters = [
  noArrivalsFilterExpression,
  notDropOffOnlyFilterExpression,
];
