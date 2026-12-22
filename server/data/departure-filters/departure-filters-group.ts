import {
  type CustomStopDepartureFilterConfig,
  type CustomStopDepartureFilterGroupConfig,
  type DepartureFilterButtonStyle,
} from "@/server/config/index.js";
import type { DepartureFilterFunctionBuilder } from "@/server/data/departure-filters/types.js";
import { DepartureFilterExpressionClause } from "@/shared/data/departure-filters/departure-filter-expression-clause.js";
import { customFilterDefaultSortOrder } from "@/shared/data/departure-filters/departure-filter-sort-order.js";
import { areUnique } from "@dan-schel/js-utils";

type DepartureFiltersGroupFields<CustomContextType> = {
  readonly key: string;
  readonly name: string;
  readonly sortOrder: number;
  readonly items: DepartureFiltersGroupItemFields[];
  readonly functionBuilder: DepartureFilterFunctionBuilder<CustomContextType>;
  readonly forceSingleList: boolean;
  readonly buttonStyle: DepartureFilterButtonStyle;
  readonly infoString: string | null;
};

export class DepartureFiltersGroup<CustomContextType> {
  readonly key: string;
  readonly name: string;
  readonly sortOrder: number;
  readonly items: DepartureFiltersGroupItem[];
  readonly functionBuilder: DepartureFilterFunctionBuilder<CustomContextType>;
  readonly forceSingleList: boolean;
  readonly buttonStyle: DepartureFilterButtonStyle;
  readonly infoString: string | null;

  constructor(fields: DepartureFiltersGroupFields<CustomContextType>) {
    this.key = fields.key;
    this.name = fields.name;
    this.sortOrder = fields.sortOrder;
    this.items = fields.items;
    this.functionBuilder = fields.functionBuilder;
    this.forceSingleList = fields.forceSingleList;
    this.buttonStyle = fields.buttonStyle;
    this.infoString = fields.infoString;
  }

  hasValue(value: string) {
    return this.items.some((item) => item.value === value);
  }

  static build<CustomContextType>(
    config: CustomStopDepartureFilterGroupConfig<CustomContextType>,
  ) {
    if (!DepartureFilterExpressionClause.isValidKey(config.key)) {
      throw new Error(`Invalid departure filter key: ${config.key}`);
    }

    if (config.items.length === 0) {
      throw new Error("Departure filter group must have at least one item.");
    }

    if (!areUnique(config.items.map((x) => x.value))) {
      throw new Error("Values in departure filter group are duplicated.");
    }

    return new DepartureFiltersGroup({
      key: config.key,
      name: config.name,
      sortOrder: config.sortOrder ?? customFilterDefaultSortOrder,
      items: config.items.map((x) => DepartureFiltersGroupItem.build(x)),
      functionBuilder: config.functionBuilder,
      forceSingleList: config.forceSingleList ?? true,
      buttonStyle: config.buttonStyle ?? "regular",
      infoString: config.infoString ?? null,
    });
  }
}

type DepartureFiltersGroupItemFields = {
  readonly name: string;
  readonly nameWithinGroup: string;
  readonly value: string;
};

export class DepartureFiltersGroupItem {
  readonly name: string;
  readonly nameWithinGroup: string;
  readonly value: string;

  constructor(fields: DepartureFiltersGroupItemFields) {
    this.name = fields.name;
    this.nameWithinGroup = fields.nameWithinGroup;
    this.value = fields.value;
  }

  static build(config: CustomStopDepartureFilterConfig) {
    if (!DepartureFilterExpressionClause.isValidValue(config.value)) {
      throw new Error(`Invalid departure filter value: ${config.value}`);
    }

    return new DepartureFiltersGroupItem({
      name: config.name,
      nameWithinGroup: config.nameWithinGroup,
      value: config.value,
    });
  }
}
