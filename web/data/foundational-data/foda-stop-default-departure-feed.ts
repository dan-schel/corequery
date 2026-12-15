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

    // Because this `build` method is called as part of a Zod transform on the
    // FODA query, throwing here causes the query to fail, just like any other
    // zod parsing error - which is to say, the frontend handles this error
    // well, and I think this is the correct behavior (rather than just falling
    // back to an empty filter, for example).
    if (filter == null) throw new Error("Invalid filter expression");

    return new FodaStopDefaultDepartureFeed({
      name: raw.name,
      desiredCount: raw.desiredCount,
      filter,
    });
  }
}
