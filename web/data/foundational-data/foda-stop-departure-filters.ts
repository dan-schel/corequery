import type { stopFodaSchema } from "@/shared/apis/foundational-data/v1/foundational-data";
import { CorequeryFilters } from "@/shared/data/corequery-filters";
import { DepartureFilterSortOrder } from "@/shared/data/departure-filter-sort-order";
import type { FoundationalData } from "@/web/data/foundational-data";
import {
  lineFormattingSchemes,
  positionFormattingSchemes,
} from "@/web/hooks/use-terminology";
import { nonNull } from "@dan-schel/js-utils";
import type z from "zod";

type RawData = z.output<typeof stopFodaSchema>["departureFilters"];

export class FodaStopDepartureFilters {
  constructor(private readonly _raw: RawData) {}

  createGroups(
    foda: FoundationalData,
    stopId: number,
  ): FodaStopDepartureFilterGroup[] {
    const groups = [
      this._createAutomaticLineFilters(foda),
      this._createAutomaticPositionFilters(foda, stopId),
      ...this._createCustomFilters(),
    ].filter(nonNull);

    return groups.sort((a, b) => a.sortOrder - b.sortOrder);
  }

  private _createAutomaticLineFilters(
    foda: FoundationalData,
  ): FodaStopDepartureFilterGroup | null {
    if (this._raw.lines.length === 0) return null;

    const formatter = lineFormattingSchemes[foda.terminology.line];

    const items = this._raw.lines
      .map((l) => {
        const line = foda.lines.require(l);
        const formattedLineName = formatter(line.name);

        return new FodaStopDepartureFilter({
          name: formattedLineName,
          labelWithinGroup: line.name,
          filterExpression: CorequeryFilters.line(line.id),
        });
      })
      .sort((a, b) => a.labelWithinGroup.localeCompare(b.labelWithinGroup));

    return new FodaStopDepartureFilterGroup({
      label: "By line",
      sortOrder: DepartureFilterSortOrder.AUTOMATIC_LINE,
      items: items,
    });
  }

  private _createAutomaticPositionFilters(
    foda: FoundationalData,
    stopId: number,
  ): FodaStopDepartureFilterGroup | null {
    if (this._raw.positions.length === 0) return null;

    const stop = foda.stops.require(stopId);
    const formatter = positionFormattingSchemes[foda.terminology.stopPosition];

    const items = this._raw.positions
      .map((p) => {
        const position = stop.positions.require(p);

        return new FodaStopDepartureFilter({
          name: formatter(position.name),
          labelWithinGroup: position.name,
          filterExpression: CorequeryFilters.position(position.id),
        });
      })
      .sort((a, b) => a.labelWithinGroup.localeCompare(b.labelWithinGroup));

    return new FodaStopDepartureFilterGroup({
      label: "By position",
      sortOrder: DepartureFilterSortOrder.AUTOMATIC_POSITION,
      items: items,
    });
  }

  private _createCustomFilters(): FodaStopDepartureFilterGroup[] {
    return this._raw.customGroups.map((g) => {
      const items = g.items.map((i) => {
        return new FodaStopDepartureFilter({
          name: i.name,
          labelWithinGroup: i.labelWithinGroup,
          filterExpression: i.filterExpression,
        });
      });

      return new FodaStopDepartureFilterGroup({
        label: g.label,
        sortOrder: g.sortOrder,
        items: items,
      });
    });
  }
}

type FodaStopDepartureFilterGroupFields = {
  readonly label: string;
  readonly sortOrder: number;
  readonly items: readonly FodaStopDepartureFilter[];
};

export class FodaStopDepartureFilterGroup {
  readonly label: string;
  readonly sortOrder: number;
  readonly items: readonly FodaStopDepartureFilter[];

  constructor(fields: FodaStopDepartureFilterGroupFields) {
    this.label = fields.label;
    this.sortOrder = fields.sortOrder;
    this.items = fields.items;
  }

  includesFilterExpression(filterExpression: string): boolean {
    return this.items.some(
      (item) => item.filterExpression === filterExpression,
    );
  }
}

type FodaStopDepartureFilterFields = {
  readonly name: string;
  readonly labelWithinGroup: string;
  readonly filterExpression: string;
};

export class FodaStopDepartureFilter {
  readonly name: string;
  readonly labelWithinGroup: string;
  readonly filterExpression: string;

  constructor(fields: FodaStopDepartureFilterFields) {
    this.name = fields.name;
    this.labelWithinGroup = fields.labelWithinGroup;
    this.filterExpression = fields.filterExpression;
  }
}
