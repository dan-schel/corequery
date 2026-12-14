import type { stopFodaSchema } from "@/shared/apis/foundational-data/v1/foundational-data";
import { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";
import type z from "zod";

type RawData = z.output<typeof stopFodaSchema>["defaultDepartureFeeds"][number];

type FodaStopDefaultDepartureFeedFields = {
  readonly name: string;
  readonly desiredCount: number;
  readonly filter: DepartureFilterExpression;
};

export class FodaStopDefaultDepartureFeed {
  readonly name: string;
  readonly desiredCount: number;
  readonly filter: DepartureFilterExpression;

  constructor(fields: FodaStopDefaultDepartureFeedFields) {
    this.name = fields.name;
    this.desiredCount = fields.desiredCount;
    this.filter = fields.filter;
  }

  static build(raw: RawData) {
    const filter = DepartureFilterExpression.parse(raw.filterExpression);

    // TODO: Could consider just silently using an empty filter expression?
    // This should be linted server-side long before it gets to the frontend.
    if (filter == null) throw new Error("Invalid filter expression");

    return new FodaStopDefaultDepartureFeed({
      name: raw.name,
      desiredCount: raw.desiredCount,
      filter,
    });
  }
}
