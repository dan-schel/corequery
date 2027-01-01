export class Tags {
  static readonly EMPTY = new Tags(new Set());

  constructor(private readonly _tags: Set<number>) {}

  has(tag: number): boolean {
    return this._tags.has(tag);
  }

  all(): readonly number[] {
    return Array.from(this._tags);
  }

  static build(tags: readonly number[]): Tags {
    return new Tags(new Set(tags));
  }
}
