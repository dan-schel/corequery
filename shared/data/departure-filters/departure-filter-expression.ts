import { DepartureFilterExpressionClause } from "@/shared/data/departure-filters/departure-filter-expression-clause.js";
import {
  notArrivalFilterKey,
  notDropOffOnlyFilterKey,
} from "@/shared/data/departure-filters/departure-filter-keys.js";
import { areUnique, nonNull, unique } from "@dan-schel/js-utils";

export class DepartureFilterExpression {
  static readonly EMPTY = new DepartureFilterExpression([]);

  static readonly DEFAULT = new DepartureFilterExpression([
    DepartureFilterExpressionClause.NOT_ARRIVAL,
    DepartureFilterExpressionClause.NOT_DROP_OFF_ONLY,
  ]);

  readonly showArrivals: boolean;
  readonly showDropOffOnly: boolean;

  constructor(readonly clauses: readonly DepartureFilterExpressionClause[]) {
    this.showArrivals = !this.has(notArrivalFilterKey, null);
    this.showDropOffOnly = !this.has(notDropOffOnlyFilterKey, null);
  }

  static parse(input: string) {
    if (input === "") return new DepartureFilterExpression([]);

    const clauses = input.split(" ");
    if (clauses.some((x) => x.trim().length === 0)) return null;

    const parsedClauses = clauses.map((part) =>
      DepartureFilterExpressionClause.parse(part),
    );
    const successfullyParsedClauses = parsedClauses.filter(nonNull);
    if (successfullyParsedClauses.length !== parsedClauses.length) return null;

    if (!areUnique(successfullyParsedClauses.map((c) => c.key))) return null;

    return new DepartureFilterExpression(successfullyParsedClauses);
  }

  asString(): string {
    return this.clauses
      .map((c) => c.asString())
      .sort((a, b) => a.localeCompare(b))
      .join(" ");
  }

  toggleShowArrivals() {
    return this.toggle(notArrivalFilterKey, null);
  }

  toggleShowDropOffOnly() {
    return this.toggle(notDropOffOnlyFilterKey, null);
  }

  toggle(key: string, value: string | null): DepartureFilterExpression {
    return this.has(key, value)
      ? this._remove(key, value)
      : this._add(key, value);
  }

  has(key: string, value: string | null): boolean {
    const existing = this.clauses.find((c) => c.key === key);

    if (existing == null) {
      return false;
    } else if (value == null) {
      return existing.isValueless();
    } else {
      return existing.has(value);
    }
  }

  getClause(key: string): DepartureFilterExpressionClause | null {
    return this.clauses.find((c) => c.key === key) ?? null;
  }

  setValues(key: string, values: readonly string[]): DepartureFilterExpression {
    const newClause = new DepartureFilterExpressionClause(key, values);
    return new DepartureFilterExpression([
      ...this.clauses.filter((c) => c.key !== key),
      newClause,
    ]);
  }

  hasClause(clause: DepartureFilterExpressionClause): boolean {
    return this.clauses.some((c) => c.equals(clause));
  }

  union(other: DepartureFilterExpression): DepartureFilterExpression {
    const allKeys = unique([
      ...this.clauses.map((c) => c.key),
      ...other.clauses.map((c) => c.key),
    ]);

    const newClauses = allKeys.map((key) => {
      const uniqueValues = unique([
        ...(this.clauses.find((c) => c.key === key)?.values ?? []),
        ...(other.clauses.find((c) => c.key === key)?.values ?? []),
      ]);
      return new DepartureFilterExpressionClause(key, uniqueValues);
    });

    return new DepartureFilterExpression(newClauses);
  }

  hasNonDefaultClauses(): boolean {
    return this.clauses.some(
      (c) => c.key !== notArrivalFilterKey && c.key !== notDropOffOnlyFilterKey,
    );
  }

  private _add(key: string, value: string | null): DepartureFilterExpression {
    const existingValues = this.getClause(key)?.values ?? [];
    const additionalValues = value == null ? [] : [value];
    const newValues = unique([...existingValues, ...additionalValues]);

    return this.setValues(key, newValues);
  }

  private _remove(
    key: string,
    value: string | null,
  ): DepartureFilterExpression {
    const existing = this.getClause(key);
    if (existing == null) return this;

    if (value == null) {
      if (existing.isValueless()) {
        return this._removeClause(key);
      } else {
        return this;
      }
    } else {
      if (existing.has(value) && existing.values.length === 1) {
        return this._removeClause(key);
      } else {
        const newValues = existing.values.filter((v) => v !== value);
        return this.setValues(key, newValues);
      }
    }
  }

  private _removeClause(key: string): DepartureFilterExpression {
    const newClauses = this.clauses.filter((c) => c.key !== key);
    return new DepartureFilterExpression(newClauses);
  }
}
