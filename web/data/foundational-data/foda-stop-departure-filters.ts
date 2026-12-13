import type { stopFodaSchema } from "@/shared/apis/foundational-data/v1/foundational-data";
import { CorequeryFilters } from "@/shared/data/corequery-filters";
import { DepartureFilterSortOrder } from "@/shared/data/departure-filter-sort-order";
import type { FoundationalData } from "@/web/data/foundational-data";
import {
  lineFormattingSchemes,
  pluralServicesTerms,
  positionFormattingSchemes,
} from "@/web/hooks/use-terminology";
import { groupBy, itsOk, nonNull } from "@dan-schel/js-utils";
import type z from "zod";

type RawData = z.output<typeof stopFodaSchema>["departureFilters"];

export class FodaStopDepartureFilters {
  static readonly notArrival = CorequeryFilters.not(CorequeryFilters.arr);
  static readonly notDropOffOnly = CorequeryFilters.not(CorequeryFilters.doo);

  constructor(
    private readonly _raw: RawData,
    private readonly _stopId: number,
  ) {}

  get defaultFilters(): readonly string[] {
    return [
      FodaStopDepartureFilters.notArrival,
      FodaStopDepartureFilters.notDropOffOnly,
    ];
  }

  format(selectedFilters: readonly string[], foda: FoundationalData) {
    const nonDefaultFilters = this.extractNonDefaultFilters(selectedFilters);

    if (nonDefaultFilters.length === 0) {
      const pluralServicesTerm = pluralServicesTerms[foda.terminology.service];

      const showArrivals = !selectedFilters.includes(
        FodaStopDepartureFilters.notArrival,
      );
      const showDropOffOnly = !selectedFilters.includes(
        FodaStopDepartureFilters.notDropOffOnly,
      );

      if (showArrivals && showDropOffOnly) {
        return `All ${pluralServicesTerm} (including arrivals and drop off only)`;
      } else if (showArrivals) {
        return `All ${pluralServicesTerm} (including arrivals)`;
      } else if (showDropOffOnly) {
        return `All ${pluralServicesTerm} (including drop off only)`;
      } else {
        return `All ${pluralServicesTerm}`;
      }
    }

    const availableFilterGroups = this.createGroups(foda);

    const names = availableFilterGroups.flatMap((g) =>
      g.items
        .filter((i) => nonDefaultFilters.includes(i.filterExpression))
        .map((i) => i.name),
    );

    // Not using listifyAnd/listifyOr because the and/or relationship between
    // the filters depends on the group, and so formatting that correctly would
    // complex, and likely an exercise in excessive bracket use. It means this
    // formatted string is somewhat flawed, but it should be discernible to the
    // user after they've seen the way the filter controls are laid out.
    return names.join(", ");
  }

  extractNonDefaultFilters(filters: readonly string[]): readonly string[] {
    const defaultFilters = this.defaultFilters;
    return filters.filter((f) => !defaultFilters.includes(f));
  }

  includesNonDefaultFilters(filters: readonly string[]): boolean {
    return this.extractNonDefaultFilters(filters).length > 0;
  }

  createFilterExpression(
    selectedFilters: readonly string[],
    foda: FoundationalData,
  ): string {
    const availableFilterGroups = this.createGroups(foda);

    const mappedByGroup = selectedFilters.map((f) => {
      // TODO: This code (as well as some in the filter controls which controls
      // which buttons are deselected when toggling on a new filter), assumes a
      // filter expression can only exist in one group at a time. I don't think
      // this'll also be true, so passing `selectedFilters` as a string array
      // with no metadata about the selected group is not sufficient. It also
      // means restoring filters from a URL will be ambiguous if the URL only
      // contains the filter expression. Maybe we need a special syntax for URLs
      // so it can be like `line:5,6,7+position:4` and "line" and "position"
      // refer to the group, rather than being filter prefixes.
      const group = availableFilterGroups.findIndex((g) =>
        g.items.some((i) => i.filterExpression === f),
      );

      return {
        filterExpression: f,
        group: group === -1 ? null : group,
      };
    });

    const withoutGroup = mappedByGroup.filter((m) => m.group === null);
    const withGroup = mappedByGroup.filter((m) => m.group !== null);

    const grouped = groupBy(withGroup, (m) => itsOk(m.group)).map((group) =>
      CorequeryFilters.or(...group.items.map((item) => item.filterExpression)),
    );

    return CorequeryFilters.and(
      ...withoutGroup.map((m) => m.filterExpression),
      ...grouped,
    );
  }

  createGroups(foda: FoundationalData): FodaStopDepartureFilterGroup[] {
    const groups = [
      this._createAutomaticLineFilters(foda),
      this._createAutomaticPositionFilters(foda),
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
  ): FodaStopDepartureFilterGroup | null {
    if (this._raw.positions.length === 0) return null;

    const stop = foda.stops.require(this._stopId);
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
