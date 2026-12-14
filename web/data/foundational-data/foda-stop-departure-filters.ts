import type { stopFodaSchema } from "@/shared/apis/foundational-data/v1/foundational-data";
import { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";
import { DepartureFilterExpressionClause } from "@/shared/data/departure-filters/departure-filter-expression-clause";
import {
  automaticLineFilterKey,
  automaticPositionFilterKey,
  notArrivalFilterKey,
  notDropOffOnlyFilterKey,
} from "@/shared/data/departure-filters/departure-filter-keys";
import {
  automaticLineFilterSortOrder,
  automaticPositionFilterSortOrder,
} from "@/shared/data/departure-filters/departure-filter-sort-order";
import type { FoundationalData } from "@/web/data/foundational-data";
import {
  lineFormattingSchemes,
  pluralServicesTerms,
  positionFormattingSchemes,
} from "@/web/hooks/use-terminology";
import { nonNull } from "@dan-schel/js-utils";
import type z from "zod";

type RawData = z.output<typeof stopFodaSchema>["departureFilters"];

export class FodaStopDepartureFilters {
  static readonly notArrival = DepartureFilterExpressionClause.createOrThrow(
    notArrivalFilterKey,
    [],
  );
  static readonly notDropOffOnly =
    DepartureFilterExpressionClause.createOrThrow(notDropOffOnlyFilterKey, []);

  constructor(
    private readonly _raw: RawData,
    private readonly _stopId: number,
  ) {}

  get default(): DepartureFilterExpression {
    return DepartureFilterExpression.createOrThrow([
      FodaStopDepartureFilters.notArrival,
      FodaStopDepartureFilters.notDropOffOnly,
    ]);
  }

  format(filter: DepartureFilterExpression, foda: FoundationalData) {
    if (this.includesNonDefaultClauses(filter)) {
      const pluralServicesTerm = pluralServicesTerms[foda.terminology.service];

      const arr = !filter.hasClause(FodaStopDepartureFilters.notArrival);
      const dpOff = !filter.hasClause(FodaStopDepartureFilters.notDropOffOnly);

      if (arr && dpOff) {
        return `All ${pluralServicesTerm} (including arrivals and drop off only)`;
      } else if (arr) {
        return `All ${pluralServicesTerm} (including arrivals)`;
      } else if (dpOff) {
        return `All ${pluralServicesTerm} (including drop off only)`;
      } else {
        return `All ${pluralServicesTerm}`;
      }
    }

    const availableFilterGroups = this.createGroups(foda);

    const names = availableFilterGroups.flatMap((g) =>
      g.items.filter((i) => filter.has(g.key, i.value)).map((i) => i.name),
    );

    // Not using listifyAnd/listifyOr because the and/or relationship between
    // the filters depends on the group, and so formatting that correctly would
    // complex, and likely an exercise in excessive bracket use. It means this
    // formatted string is somewhat flawed, but it should be discernible to the
    // user after they've seen the way the filter controls UI is laid out.
    return names.join(", ");
  }

  includesNonDefaultClauses(filter: DepartureFilterExpression): boolean {
    return filter.clauses.some((f) => this._isNonDefaultClause(f));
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
          nameWithinGroup: line.name,
          value: line.id.toFixed(),
        });
      })
      .sort((a, b) => a.nameWithinGroup.localeCompare(b.nameWithinGroup));

    return new FodaStopDepartureFilterGroup({
      key: automaticLineFilterKey,
      name: "By line",
      sortOrder: automaticLineFilterSortOrder,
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
          nameWithinGroup: position.name,
          value: position.id.toFixed(),
        });
      })
      .sort((a, b) => a.nameWithinGroup.localeCompare(b.nameWithinGroup));

    return new FodaStopDepartureFilterGroup({
      key: automaticPositionFilterKey,
      name: "By position",
      sortOrder: automaticPositionFilterSortOrder,
      items: items,
    });
  }

  private _createCustomFilters(): FodaStopDepartureFilterGroup[] {
    return this._raw.customGroups.map((g) => {
      const items = g.items.map((i) => {
        return new FodaStopDepartureFilter({
          name: i.name,
          nameWithinGroup: i.nameWithinGroup,
          value: i.value,
        });
      });

      return new FodaStopDepartureFilterGroup({
        key: g.key,
        name: g.name,
        sortOrder: g.sortOrder,
        items: items,
      });
    });
  }

  private _isNonDefaultClause(
    clause: DepartureFilterExpressionClause,
  ): boolean {
    return !this.default.hasClause(clause);
  }
}

type FodaStopDepartureFilterGroupFields = {
  readonly key: string;
  readonly name: string;
  readonly sortOrder: number;
  readonly items: readonly FodaStopDepartureFilter[];
};

export class FodaStopDepartureFilterGroup {
  readonly key: string;
  readonly name: string;
  readonly sortOrder: number;
  readonly items: readonly FodaStopDepartureFilter[];

  constructor(fields: FodaStopDepartureFilterGroupFields) {
    this.key = fields.key;
    this.name = fields.name;
    this.sortOrder = fields.sortOrder;
    this.items = fields.items;
  }

  hasValue(value: string): boolean {
    return this.items.some((item) => item.value === value);
  }
}

type FodaStopDepartureFilterFields = {
  readonly name: string;
  readonly nameWithinGroup: string;
  readonly value: string;
};

export class FodaStopDepartureFilter {
  readonly name: string;
  readonly nameWithinGroup: string;
  readonly value: string;

  constructor(fields: FodaStopDepartureFilterFields) {
    this.name = fields.name;
    this.nameWithinGroup = fields.nameWithinGroup;
    this.value = fields.value;
  }
}
