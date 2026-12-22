import type { stopFodaSchema } from "@/shared/apis/foundational-data/v1/foundational-data";
import { DepartureFilterExpression } from "@/shared/data/departure-filters/departure-filter-expression";
import {
  automaticLineFilterKey,
  automaticPositionFilterKey,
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
  singularLineTerms,
  singularPositionTerm,
  singularPositionTermCapitalised,
  singularServiceTerm,
} from "@/web/hooks/use-terminology";
import { nonNull } from "@dan-schel/js-utils";
import type z from "zod";

type RawData = z.output<typeof stopFodaSchema>["departureFilters"];

export class FodaStopDepartureFilters {
  constructor(
    private readonly _raw: RawData,
    private readonly _stopId: number,
  ) {}

  format(filter: DepartureFilterExpression, foda: FoundationalData) {
    if (!filter.hasNonDefaultClauses()) {
      const pluralServicesTerm = pluralServicesTerms[foda.terminology.service];

      if (filter.showArrivals && filter.showDropOffOnly) {
        return `All ${pluralServicesTerm} (including arrivals and drop off only)`;
      } else if (filter.showArrivals) {
        return `All ${pluralServicesTerm} (including arrivals)`;
      } else if (filter.showDropOffOnly) {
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

  createGroups(foda: FoundationalData): FodaStopDepartureFilterGroup[] {
    const groups = [
      this._createAutomaticLineFilters(foda),
      this._createAutomaticPositionFilters(foda),
      ...this._createCustomFilters(),
    ].filter(nonNull);

    return groups.sort((a, b) => a.sortOrder - b.sortOrder);
  }

  shouldForceSingleList(
    filter: DepartureFilterExpression,
    foda: FoundationalData,
  ) {
    const availableFilterGroups = this.createGroups(foda);

    return availableFilterGroups.some(
      (g) =>
        g.forceSingleList && g.items.some((i) => filter.has(g.key, i.value)),
    );
  }

  private _createAutomaticLineFilters(
    foda: FoundationalData,
  ): FodaStopDepartureFilterGroup | null {
    if (this._raw.lines.length === 0) return null;

    const formatter = lineFormattingSchemes[foda.terminology.line];
    const term = singularLineTerms[foda.terminology.line];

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
      name: `By ${term}`,
      sortOrder: automaticLineFilterSortOrder,
      items: items,
      forceSingleList: this._raw.linesForceSingleList,
      buttonStyle: "regular",
      infoString: null,
    });
  }

  private _createAutomaticPositionFilters(
    foda: FoundationalData,
  ): FodaStopDepartureFilterGroup | null {
    if (this._raw.positions.length === 0) return null;

    const stop = foda.stops.require(this._stopId);
    const formatter = positionFormattingSchemes[foda.terminology.stopPosition];
    const term = singularPositionTerm[foda.terminology.stopPosition];
    const termCapitalised =
      singularPositionTermCapitalised[foda.terminology.stopPosition];
    const serviceTerm = singularServiceTerm[foda.terminology.service];

    const items = this._raw.positions
      .map((p) => {
        const position = stop.positions.require(p);

        return new FodaStopDepartureFilter({
          name: formatter(position.name),
          nameWithinGroup: position.name,
          value: position.id.toFixed(),
        });
      })
      .sort((a, b) =>
        a.nameWithinGroup.localeCompare(b.nameWithinGroup, "en", {
          numeric: true,
        }),
      );

    return new FodaStopDepartureFilterGroup({
      key: automaticPositionFilterKey,
      name: `By ${term}`,
      sortOrder: automaticPositionFilterSortOrder,
      items: items,
      forceSingleList: this._raw.positionsForceSingleList,
      buttonStyle: "large",
      infoString: this._raw.showPositionsUnreliableWarning
        ? `${termCapitalised} filtering can be unreliable, especially if the ${term} a ${serviceTerm} will use is unknown.`
        : null,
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
        forceSingleList: g.forceSingleList,
        buttonStyle: g.buttonStyle,
        infoString: g.infoString,
      });
    });
  }
}

type FodaStopDepartureFilterGroupButtonStyle = "regular" | "large";

type FodaStopDepartureFilterGroupFields = {
  readonly key: string;
  readonly name: string;
  readonly sortOrder: number;
  readonly items: readonly FodaStopDepartureFilter[];
  readonly forceSingleList: boolean;
  readonly buttonStyle: FodaStopDepartureFilterGroupButtonStyle;
  readonly infoString: string | null;
};

export class FodaStopDepartureFilterGroup {
  readonly key: string;
  readonly name: string;
  readonly sortOrder: number;
  readonly items: readonly FodaStopDepartureFilter[];
  readonly forceSingleList: boolean;
  readonly buttonStyle: FodaStopDepartureFilterGroupButtonStyle;
  readonly infoString: string | null;

  constructor(fields: FodaStopDepartureFilterGroupFields) {
    this.key = fields.key;
    this.name = fields.name;
    this.sortOrder = fields.sortOrder;
    this.items = fields.items;
    this.forceSingleList = fields.forceSingleList;
    this.buttonStyle = fields.buttonStyle;
    this.infoString = fields.infoString;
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
