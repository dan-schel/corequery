// TODO: I don't think I like this idea. Shouldn't we use DepartureFilterTokens
// instead of raw strings? Why can't the consumer app configure filters using
// tokens?
export class CorequeryFilters {
  static readonly arr = "arr";
  static readonly doo = "doo"; // Drop off only (formerly sdo/"set down only").

  static readonly notArr = CorequeryFilters.not(CorequeryFilters.arr);
  static readonly notDoo = CorequeryFilters.not(CorequeryFilters.doo);

  static readonly linePrefix = "line";
  static readonly positionPrefix = "position";
  static readonly serviceTagPrefix = "service-tag";
  static readonly lineTagPrefix = "line-tag";

  static line(lineId: number) {
    return `${this.linePrefix}:${lineId}`;
  }

  static position(positionId: number) {
    return `${this.positionPrefix}:${positionId}`;
  }

  static serviceTag(serviceTag: number) {
    return `${this.serviceTagPrefix}:${serviceTag}`;
  }

  static lineTag(lineTag: number) {
    return `${this.lineTagPrefix}:${lineTag}`;
  }

  static not(filterExpression: string) {
    return `!${filterExpression}`;
  }

  static or(...filterExpressions: string[]) {
    if (filterExpressions.some((x) => x.includes(" "))) {
      throw new Error("Filter expression is too complex.");
    }

    return filterExpressions.join("|");
  }

  static and(...filterExpressions: string[]) {
    // TODO: As the TODO above suggests, let's use filter tokens! The `trim()`
    // deals with "" as a filter expression, but it shouldn't have to!
    return filterExpressions.join(" ").trim();
  }

  static cnf(filterExpressions: string[][]) {
    return CorequeryFilters.and(
      ...filterExpressions.map((x) => CorequeryFilters.or(...x)),
    );
  }
}
