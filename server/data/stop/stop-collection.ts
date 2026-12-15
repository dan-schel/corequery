import { Collection } from "@/shared/data/collection.js";
import { Stop } from "@/server/data/stop/stop.js";
import type {
  GetCanonicalLinesServingStopConfig,
  GetFiltersAndFeedsForStopConfig,
  StopConfig,
  TagSuccessionConfig,
} from "@/server/config/index.js";

export class StopCollection<CustomContextType> extends Collection<
  number,
  Stop<CustomContextType>
> {
  static build<CustomContextType>(
    stops: readonly StopConfig[],
    stopTagSuccession: TagSuccessionConfig,
    getCanonicalLinesServingStop: GetCanonicalLinesServingStopConfig,
    getFiltersAndFeedsForStop: GetFiltersAndFeedsForStopConfig<CustomContextType>,
  ) {
    return new StopCollection<CustomContextType>(
      stops.map((s) =>
        Stop.build(
          s,
          stopTagSuccession,
          getCanonicalLinesServingStop,
          getFiltersAndFeedsForStop,
        ),
      ),
    );
  }

  protected _getID(item: Stop<CustomContextType>): number {
    return item.id;
  }

  protected _getRequireFailError(id: number): Error {
    return new Error(`No stop with ID #${id}.`);
  }

  protected _getPredicateFailError(): Error {
    return new Error("No matching stop.");
  }
}
