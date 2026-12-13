import type { Tags } from "@/server/data/tags.js";

export type GetDepartureFiltersForStopConfig = (
  stopId: number,
  stopTags: Tags,
) => StopDepartureFiltersConfig;

export type StopDepartureFiltersConfig = {
  readonly lines: "off" | "canonical" | readonly number[];
  readonly positions: "off" | "all" | readonly number[];
  readonly customGroups: readonly CustomStopDepartureFilterGroupConfig[];
};

export type CustomStopDepartureFilterGroupConfig = {
  readonly label: string;
  readonly sortOrder?: number;
  readonly items: readonly CustomStopDepartureFilterConfig[];
};

export type CustomStopDepartureFilterConfig = {
  readonly name: string;
  readonly labelWithinGroup: string;
  readonly filterExpression: string;
};
