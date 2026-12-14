import { DepartureFilterExpressionClause } from "@/shared/data/departure-filters/departure-filter-expression-clause.js";
import { areUnique, nonNull } from "@dan-schel/js-utils";

export class DepartureFilterExpression {
  static readonly EMPTY = DepartureFilterExpression.createOrThrow([]);

  private constructor(
    readonly clauses: readonly DepartureFilterExpressionClause[],
  ) {}

  toggleOrThrow(key: string, value: string | null): DepartureFilterExpression {
    return this.has(key, value)
      ? this.removeOrThrow(key, value)
      : this.addOrThrow(key, value);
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

  addOrThrow(key: string, value: string | null): DepartureFilterExpression {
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

  removeOrThrow(key: string, value: string | null): DepartureFilterExpression {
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
