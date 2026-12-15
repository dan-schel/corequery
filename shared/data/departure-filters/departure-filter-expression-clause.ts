import { areUnique, arraysMatch, itsOk, unique } from "@dan-schel/js-utils";

export class DepartureFilterExpressionClause {
  private constructor(
    readonly key: string,
    readonly values: readonly string[],
  ) {}

  hasValue(value: string): boolean {
    return this.values.includes(value);
  }

  addOrThrow(value: string): DepartureFilterExpressionClause {
    if (this.values.length === 0) throw new Error(`Clause is valueless.`);

    DepartureFilterExpressionClause.throwUnlessValidValue(value);

    if (this.values.includes(value)) throw new Error(`Double value: ${value}`);

    return new DepartureFilterExpressionClause(this.key, [
      ...this.values,
      value,
    ]);
  }

  removeOrThrow(value: string): DepartureFilterExpressionClause {
    if (!this.values.includes(value)) throw new Error(`No value: ${value}`);

    if (this.values.length === 1) throw new Error(`Clause becomes valueless.`);

    return new DepartureFilterExpressionClause(
      this.key,
      this.values.filter((v) => v !== value),
    );
  }

  union(
    other: DepartureFilterExpressionClause,
  ): DepartureFilterExpressionClause {
    if (!this.isSameKey(other)) throw new Error(`Unable to union (wrong key).`);

    const combinedValues = unique([...this.values, ...other.values]);
    return new DepartureFilterExpressionClause(this.key, combinedValues);
  }

  static createOrThrow(key: string, values: readonly string[]) {
    DepartureFilterExpressionClause.throwUnlessValidKey(key);

    for (const value of values) {
      DepartureFilterExpressionClause.throwUnlessValidValue(value);
    }

    if (!areUnique(values)) throw new Error(`Some values are duplicated.`);

    return new DepartureFilterExpressionClause(key, [...values]);
  }

  static parse(input: string): DepartureFilterExpressionClause | null {
    if (!/^[a-z-]+(:[a-z0-9-]+(,[a-z0-9-]+)*)?$/.test(input)) {
      return null;
    }

    if (!input.includes(":")) {
      return new DepartureFilterExpressionClause(input, []);
    }

    const pieces = input.split(":");
    const key = itsOk(pieces[0]);
    const values = itsOk(pieces[1]).split(",");

    if (!areUnique(values)) return null;

    return new DepartureFilterExpressionClause(key, values);
  }

  asString(): string {
    if (this.values.length === 0) {
      return this.key;
    } else {
      const sortedValues = [...this.values].sort();
      return `${this.key}:${sortedValues.join(",")}`;
    }
  }

  isValueless(): boolean {
    return this.values.length === 0;
  }

  static throwUnlessValidKey(key: string) {
    if (!/^[a-z-]+$/.test(key)) {
      throw new Error(`Invalid departure filter key: ${key}`);
    }
  }

  static throwUnlessValidValue(value: string) {
    if (!/^[a-z0-9-]+$/.test(value)) {
      throw new Error(`Invalid departure filter value: ${value}`);
    }
  }

  withValuesOrThrow(
    values: readonly string[],
  ): DepartureFilterExpressionClause {
    for (const value of values) {
      DepartureFilterExpressionClause.throwUnlessValidValue(value);
    }

    if (!areUnique(values)) throw new Error(`Some values are duplicated.`);

    return new DepartureFilterExpressionClause(this.key, [...values]);
  }

  isSameKey(other: DepartureFilterExpressionClause): boolean {
    return this.key === other.key;
  }

  equals(other: DepartureFilterExpressionClause): boolean {
    return this.key === other.key && arraysMatch(this.values, other.values);
  }
}
