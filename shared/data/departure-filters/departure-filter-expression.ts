import { DepartureFilterExpressionClause } from "@/shared/data/departure-filters/departure-filter-expression-clause.js";
import {
  notArrivalFilterKey,
  notDropOffOnlyFilterKey,
} from "@/shared/data/departure-filters/departure-filter-keys.js";
import { areUnique, nonNull, unique } from "@dan-schel/js-utils";

export class DepartureFilterExpression {
  static readonly EMPTY = DepartureFilterExpression.createOrThrow([]);

  readonly showArrivals: boolean;
  readonly showDropOffOnly: boolean;

  private constructor(
    readonly clauses: readonly DepartureFilterExpressionClause[],
  ) {
    // TODO: Let's validate stuff here, rather than having a bunch of ...orThrow
    // methods. This constructor can then be public. Same for the clauses class.

    this.showArrivals = !this.has(notArrivalFilterKey, null);
    this.showDropOffOnly = !this.has(notDropOffOnlyFilterKey, null);
  }

  toggleShowArrivals() {
    return this.toggleOrThrow(notArrivalFilterKey, null);
  }

  toggleShowDropOffOnly() {
    return this.toggleOrThrow(notDropOffOnlyFilterKey, null);
  }

  getClause(key: string): DepartureFilterExpressionClause | null {
    return this.clauses.find((c) => c.key === key) ?? null;
  }

  // TODO: Be a bit more chill with the interface. Most of its used by the
  // frontend.
  toggleOrThrow(key: string, value: string | null): DepartureFilterExpression {
    return this.has(key, value)
      ? this._removeOrThrow(key, value)
      : this._addOrThrow(key, value);
  }

  replaceValues(
    key: string,
    values: readonly string[],
  ): DepartureFilterExpression {
    const existing = this.clauses.find((c) => c.key === key);

    if (existing == null) throw new Error(`No clause for key: ${key}`);

    const newClause = DepartureFilterExpressionClause.createOrThrow(
      key,
      values,
    );
    const newClauses = this.clauses.map((c) => (c.key === key ? newClause : c));
    return new DepartureFilterExpression(newClauses);
  }

  has(key: string, value: string | null): boolean {
    const existing = this.clauses.find((c) => c.key === key);
    if (existing == null) return false;

    if (value == null) {
      return existing.values.length === 0;
    } else {
      return existing.hasValue(value);
    }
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
      const thisClause = this.clauses.find((c) => c.key === key);
      const otherClause = other.clauses.find((c) => c.key === key);

      if (thisClause != null && otherClause != null) {
        return thisClause.union(otherClause);
      } else if (thisClause != null) {
        return thisClause;
      } else if (otherClause != null) {
        return otherClause;
      } else {
        // Impossible!
        throw new Error();
      }
    });

    return new DepartureFilterExpression(newClauses);
  }

  private _addOrThrow(
    key: string,
    value: string | null,
  ): DepartureFilterExpression {
    const existing = this.clauses.find((c) => c.key === key);

    if (existing == null) {
      const newClause =
        value == null
          ? DepartureFilterExpressionClause.createOrThrow(key, [])
          : DepartureFilterExpressionClause.createOrThrow(key, [value]);

      return new DepartureFilterExpression([...this.clauses, newClause]);
    }

    if (value == null) throw new Error(`Clause isn't valueless.`);

    const newClauses = this.clauses.map((c) => {
      return c.key === key ? c.addOrThrow(value) : c;
    });
    return new DepartureFilterExpression(newClauses);
  }

  private _removeOrThrow(
    key: string,
    value: string | null,
  ): DepartureFilterExpression {
    const existing = this.clauses.find((c) => c.key === key);
    if (existing == null) throw new Error(`No clause for key: ${key}`);

    if (value == null) {
      if (existing.values.length > 0) throw new Error(`Clause has values.`);

      const newClauses = this.clauses.filter((c) => c.key !== key);
      return new DepartureFilterExpression(newClauses);
    }

    if (existing.values.length === 1 && existing.hasValue(value)) {
      const newClauses = this.clauses.filter((c) => c.key !== key);
      return new DepartureFilterExpression(newClauses);
    }

    const newClauses = this.clauses.map((c) => {
      return c.key === key ? c.removeOrThrow(value) : c;
    });
    return new DepartureFilterExpression(newClauses);
  }

  static createOrThrow(clauses: readonly DepartureFilterExpressionClause[]) {
    if (!areUnique(clauses.map((c) => c.key))) throw new Error(`Double keys.`);
    return new DepartureFilterExpression([...clauses]);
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
}
