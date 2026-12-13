import { mapClamp } from "@dan-schel/js-utils";

export class DepartureFilterSortOrder {
  static readonly AUTOMATIC_LINE = 1;
  static readonly AUTOMATIC_POSITION = 2;
  static readonly CUSTOM_DEFAULT = 3;

  static aboveAutoLine(internalSortOrder: number): number {
    return DepartureFilterSortOrder._between(
      internalSortOrder,
      0,
      DepartureFilterSortOrder.AUTOMATIC_LINE,
    );
  }

  static betweenAutoLineAndAutoPosition(internalSortOrder: number): number {
    return DepartureFilterSortOrder._between(
      internalSortOrder,
      DepartureFilterSortOrder.AUTOMATIC_LINE,
      DepartureFilterSortOrder.AUTOMATIC_POSITION,
    );
  }

  static belowAutoPosition(internalSortOrder: number): number {
    return DepartureFilterSortOrder._between(
      internalSortOrder,
      DepartureFilterSortOrder.AUTOMATIC_POSITION,
      DepartureFilterSortOrder.CUSTOM_DEFAULT,
    );
  }

  private static _between(
    internalSortOrder: number,
    start: number,
    end: number,
  ): number {
    const epsilon = 0.000001;
    return mapClamp(internalSortOrder, 0, 1, start + epsilon, end - epsilon);
  }
}
