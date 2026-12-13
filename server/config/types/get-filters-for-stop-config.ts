import type { DepartureFilterFunctionBuilder } from "@/server/data/departure-filters/types.js";
import type { Tags } from "@/server/data/tags.js";

export type GetDepartureFiltersForStopConfig<CustomContextType> = (
  stopId: number,
  stopTags: Tags,
) => StopDepartureFiltersConfig<CustomContextType>;

export type StopDepartureFiltersConfig<CustomContextType> = {
  readonly lines: "off" | "canonical" | readonly number[];
  readonly positions: "off" | "all" | readonly number[];
  readonly customGroups: readonly CustomStopDepartureFilterGroupConfig<CustomContextType>[];
};

export type CustomStopDepartureFilterGroupConfig<CustomContextType> = {
  readonly key: string;
  readonly name: string;
  readonly sortOrder?: number;
  readonly items: readonly CustomStopDepartureFilterConfig[];
  readonly functionBuilder: DepartureFilterFunctionBuilder<CustomContextType>;
};

export type CustomStopDepartureFilterConfig = {
  readonly name: string;
  readonly nameWithinGroup: string;
  readonly value: string;
};
