import type { StopDefaultDepartureFeedConfig } from "@/server/config/index.js";
import type { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression.js";

type StopDefaultDepartureFeedFields = {
  readonly name: string;
  readonly desiredCount: number;
  readonly filter: DepartureFilterExpression;
};

export class StopDefaultDepartureFeed {
  readonly name: string;
  readonly desiredCount: number;
  readonly filter: DepartureFilterExpression;

  constructor(fields: StopDefaultDepartureFeedFields) {
    this.name = fields.name;
    this.desiredCount = fields.desiredCount;
    this.filter = fields.filter;
  }

  static buildAll(configs: readonly StopDefaultDepartureFeedConfig[]) {
    return configs.map((x) => StopDefaultDepartureFeed.build(x));
  }

  static build(config: StopDefaultDepartureFeedConfig) {
    return new StopDefaultDepartureFeed({
      name: config.name,
      desiredCount: config.desiredCount,
      filter: config.filter,
    });
  }
}
