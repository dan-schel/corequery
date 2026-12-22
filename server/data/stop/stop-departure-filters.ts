import type { StopDepartureFiltersConfig } from "@/server/config/types/get-filters-and-feeds-for-stop-config.js";
import { DepartureFiltersGroup } from "@/server/data/departure-filters/departure-filters-group.js";
import {
  LINE_FILTER_BUILDER,
  NOT_ARRIVAL_FILTER_BUILDER,
  NOT_DROP_OFF_ONLY_FILTER_BUILDER,
  POSITION_FILTER_BUILDER,
} from "@/server/data/departure-filters/index.js";
import type { StopPosition } from "@/server/data/stop/stop-position.js";
import {
  automaticLineFilterKey,
  automaticPositionFilterKey,
  notArrivalFilterKey,
  notDropOffOnlyFilterKey,
} from "@/shared/data/departure-filters/departure-filter-keys.js";
import { areUnique } from "@dan-schel/js-utils";

type StopDepartureFiltersFields<CustomContextType> = {
  readonly lines: readonly number[];
  readonly linesForceSingleList: boolean;
  readonly positions: readonly number[];
  readonly positionsForceSingleList: boolean;
  readonly showPositionsUnreliableWarning: boolean;

  readonly customGroups: readonly DepartureFiltersGroup<CustomContextType>[];
};

export class StopDepartureFilters<CustomContextType> {
  readonly lines: readonly number[];
  readonly linesForceSingleList: boolean;
  readonly positions: readonly number[];
  readonly positionsForceSingleList: boolean;
  readonly showPositionsUnreliableWarning: boolean;

  readonly customGroups: readonly DepartureFiltersGroup<CustomContextType>[];

  constructor(fields: StopDepartureFiltersFields<CustomContextType>) {
    this.lines = fields.lines;
    this.linesForceSingleList = fields.linesForceSingleList;
    this.positions = fields.positions;
    this.positionsForceSingleList = fields.positionsForceSingleList;
    this.showPositionsUnreliableWarning = fields.showPositionsUnreliableWarning;
    this.customGroups = fields.customGroups;
  }

  getFilterFunctionBuilder(key: string) {
    // Every stop gets these, no exceptions. (Since the switches are hardcoded
    // into the filter controls UI.)
    if (key === notArrivalFilterKey) {
      return NOT_ARRIVAL_FILTER_BUILDER;
    }
    if (key === notDropOffOnlyFilterKey) {
      return NOT_DROP_OFF_ONLY_FILTER_BUILDER;
    }

    // These keys aren't globally reserved (a custom filter group can use them
    // if the stop disables the associated automatic filter), so we need to
    // check if they're active.
    if (this.lines.length > 0 && key === automaticLineFilterKey) {
      return LINE_FILTER_BUILDER;
    }
    if (this.positions.length > 0 && key === automaticPositionFilterKey) {
      return POSITION_FILTER_BUILDER;
    }

    // Otherwise, see if there's a custom group with this key.
    const customGroup = this.customGroups.find((group) => group.key === key);
    if (customGroup == null) return null;

    return customGroup.functionBuilder;
  }

  getValidItemsList(key: string): string[] {
    // Every stop gets these, no exceptions. (Since the switches are hardcoded
    // into the filter controls UI.)
    if (key === notArrivalFilterKey) return [];
    if (key === notDropOffOnlyFilterKey) return [];

    // These keys aren't globally reserved (a custom filter group can use them
    // if the stop disables the associated automatic filter), so we need to
    // check if they're active.
    if (this.lines.length > 0 && key === automaticLineFilterKey) {
      return this.lines.map((x) => x.toFixed());
    }
    if (this.positions.length > 0 && key === automaticPositionFilterKey) {
      return this.positions.map((x) => x.toFixed());
    }

    // Otherwise, see if there's a custom group with this key.
    const customGroup = this.customGroups.find((group) => group.key === key);
    if (customGroup == null) return [];

    return customGroup.items.map((x) => x.value);
  }

  static build<CustomContextType>(
    config: StopDepartureFiltersConfig<CustomContextType>,
    canonicalLinesServingStop: readonly number[],
    stopPositions: readonly StopPosition[],
  ) {
    const lines = StopDepartureFilters._buildLines(
      config.lines,
      canonicalLinesServingStop,
    );
    const positions = StopDepartureFilters._buildPositions(
      config.positions,
      stopPositions,
    );
    const customGroups = config.customGroups.map((x) =>
      DepartureFiltersGroup.build(x),
    );

    const keys = [notArrivalFilterKey, notDropOffOnlyFilterKey];
    if (lines.length > 0) keys.push(automaticLineFilterKey);
    if (positions.length > 0) keys.push(automaticPositionFilterKey);
    keys.push(...config.customGroups.map((x) => x.key));

    if (!areUnique(keys)) throw new Error("Multiple filter group keys clash.");

    return new StopDepartureFilters<CustomContextType>({
      lines,
      linesForceSingleList: config.linesForceSingleList ?? true,
      positions,
      positionsForceSingleList: config.positionsForceSingleList ?? true,
      showPositionsUnreliableWarning:
        config.showPositionsUnreliableWarning ?? false,
      customGroups,
    });
  }

  private static _buildLines<CustomContextType>(
    linesConfig: StopDepartureFiltersConfig<CustomContextType>["lines"],
    canonicalLines: readonly number[],
  ) {
    if (linesConfig === "off") {
      return [];
    } else if (linesConfig === "canonical") {
      return canonicalLines.length > 1 ? canonicalLines : [];
    } else {
      return linesConfig.length > 1 ? linesConfig : [];
    }
  }

  private static _buildPositions<CustomContextType>(
    positionsConfig: StopDepartureFiltersConfig<CustomContextType>["positions"],
    stopPositions: readonly StopPosition[],
  ) {
    if (positionsConfig === "off") {
      return [];
    } else if (positionsConfig === "all") {
      return stopPositions.length > 1 ? stopPositions.map((p) => p.id) : [];
    } else {
      return positionsConfig.length > 1 ? positionsConfig : [];
    }
  }
}
