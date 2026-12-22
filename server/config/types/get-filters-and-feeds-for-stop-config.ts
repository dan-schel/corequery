import type { DepartureFilterFunctionBuilder } from "@/server/data/departure-filters/types.js";
import type { Tags } from "@/server/data/tags.js";
import type { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression.js";

export type GetFiltersAndFeedsForStopConfig<CustomContextType> = (
  stopId: number,
  stopTags: Tags,
) => StopFiltersAndFeedsConfig<CustomContextType>;

export type StopFiltersAndFeedsConfig<CustomContextType> = {
  readonly filters: StopDepartureFiltersConfig<CustomContextType>;
  readonly defaultFeeds: readonly StopDefaultDepartureFeedConfig[];
};

export type StopDepartureFiltersConfig<CustomContextType> = {
  readonly lines: "off" | "canonical" | readonly number[];
  readonly linesForceSingleList?: boolean;
  readonly positions: "off" | "all" | readonly number[];
  readonly positionsForceSingleList?: boolean;
  readonly showPositionsUnreliableWarning?: boolean;
  readonly customGroups: readonly CustomStopDepartureFilterGroupConfig<CustomContextType>[];
};

export type DepartureFilterButtonStyle = "regular" | "large";

export type CustomStopDepartureFilterGroupConfig<CustomContextType> = {
  readonly key: string;
  readonly name: string;
  readonly sortOrder?: number;
  readonly items: readonly CustomStopDepartureFilterConfig[];
  readonly functionBuilder: DepartureFilterFunctionBuilder<CustomContextType>;
  readonly forceSingleList?: boolean;
  readonly buttonStyle?: DepartureFilterButtonStyle;
  readonly infoString?: string | null;
};

export type CustomStopDepartureFilterConfig = {
  readonly name: string;
  readonly nameWithinGroup: string;
  readonly value: string;
};

export type StopDefaultDepartureFeedConfig = {
  readonly name: string;
  readonly desiredCount: number;
  readonly filter: DepartureFilterExpression;
};
