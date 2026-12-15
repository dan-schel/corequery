import {
  notArrivalFilterKey,
  notDropOffOnlyFilterKey,
} from "@/shared/data/departure-filters/departure-filter-keys.js";
import { areUnique, arraysMatch, itsOk, unique } from "@dan-schel/js-utils";

export class DepartureFilterExpressionClause {
  static readonly NOT_ARRIVAL = new DepartureFilterExpressionClause(
    notArrivalFilterKey,
    [],
  );

  static readonly NOT_DROP_OFF_ONLY = new DepartureFilterExpressionClause(
    notDropOffOnlyFilterKey,
    [],
  );

  constructor(
    readonly key: string,
    readonly values: readonly string[],
  ) {}

  static isValidKey(key: string) {
    return /^[a-z-]+$/.test(key);
  }

  static isValidValue(value: string) {
    return /^[a-z0-9-]+$/.test(value);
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
      const sortedValues = unique(this.values).sort();
      return `${this.key}:${sortedValues.join(",")}`;
    }
  }

  has(value: string): boolean {
    return this.values.includes(value);
  }

  add(value: string): DepartureFilterExpressionClause {
    if (this.has(value)) return this;

    const newValues = [...this.values, value];
    return new DepartureFilterExpressionClause(this.key, newValues);
  }

  remove(value: string): DepartureFilterExpressionClause {
    if (!this.has(value)) return this;

    const newValues = this.values.filter((v) => v !== value);
    return new DepartureFilterExpressionClause(this.key, newValues);
  }

  union(
    other: DepartureFilterExpressionClause,
  ): DepartureFilterExpressionClause {
    if (!this.isSameKey(other)) throw new Error(`Mismatching keys.`);

    const combinedValues = unique([...this.values, ...other.values]);
    return new DepartureFilterExpressionClause(this.key, combinedValues);
  }

  isValueless(): boolean {
    return this.values.length === 0;
  }

  withValues(values: readonly string[]): DepartureFilterExpressionClause {
    return new DepartureFilterExpressionClause(this.key, values);
  }

  isSameKey(other: DepartureFilterExpressionClause): boolean {
    return this.key === other.key;
  }

  equals(other: DepartureFilterExpressionClause): boolean {
    return this.key === other.key && arraysMatch(this.values, other.values);
  }
}
