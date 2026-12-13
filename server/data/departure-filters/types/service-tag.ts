import type { Corequery } from "@/server/corequery.js";
import {
  DepartureFilterType,
  type DepartureFilterFunction,
} from "@/server/data/departure-filters/departure-filter-type.js";
import { CorequeryFilters } from "@/shared/data/corequery-filters.js";
import { parseIntNull } from "@dan-schel/js-utils";

export class ServiceTagDepartureFilterType<
  CustomContextType,
> extends DepartureFilterType<CustomContextType> {
  constructor(app: Corequery<CustomContextType>) {
    super(app, CorequeryFilters.serviceTagPrefix);
  }

  override buildFilterFunction(args: string): DepartureFilterFunction | null {
    const serviceTag = parseIntNull(args);
    if (serviceTag === null) return null;

    return (departure) => departure.serviceTags.has(serviceTag);
  }
}
