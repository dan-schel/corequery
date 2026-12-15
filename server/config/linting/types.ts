import type { CorequeryConfig } from "@/server/config/config.js";

export type LintIssue = {
  readonly message: string;
  readonly path?: string;
};

/**
 * A subset of `CorequeryConfig` which can be constant, i.e. it doesn't require
 * a reference to `Corequery` to build.
 */
export type LintableConfig<CustomContextType> = {
  readonly stops: CorequeryConfig<CustomContextType>["stops"];
  readonly lines: CorequeryConfig<CustomContextType>["lines"];
  readonly terminology: CorequeryConfig<CustomContextType>["terminology"];
  readonly formatTimezone: CorequeryConfig<CustomContextType>["formatTimezone"];
  readonly landingPage: CorequeryConfig<CustomContextType>["landingPage"];
  readonly footer: CorequeryConfig<CustomContextType>["footer"];
  readonly aboutPage: CorequeryConfig<CustomContextType>["aboutPage"];
  readonly linesPage: CorequeryConfig<CustomContextType>["linesPage"];
  readonly tags: CorequeryConfig<CustomContextType>["tags"];
  readonly getCanonicalLinesServingStop: CorequeryConfig<CustomContextType>["getCanonicalLinesServingStop"];

  // TODO: Lint this.
  readonly getFiltersAndFeedsForStop: CorequeryConfig<CustomContextType>["getFiltersAndFeedsForStop"];
};

export type LintOptions = {
  /** Options to control the lint rules for the stops config. */
  readonly stops?: Record<number, StopLintOptions>;

  /** Options to control the lint rules for the lines config. */
  readonly lines?: Record<number, LineLintOptions>;

  /** Options to control the lint rules for the lines page config. */
  readonly linesPage?: Record<number, LinesPageLineLintOptions>;
};

export type StopLintOptions = {
  /** Ignore this stop sharing the same name as other one. */
  readonly ignoreDuplicatedName?: boolean;

  /** Ignore duplicate position names within this stop. */
  readonly ignoreDuplicatedPositionName?: boolean;

  /** Ignore this stop missing a location when others have one. */
  readonly ignoreMissingLocation?: boolean;

  /** Ignore this stop missing positions when others have them. */
  readonly ignoreMissingPosition?: boolean;

  /** Ignore this stop not appearing in any diagram. */
  readonly ignoreUnusedStop?: boolean;
};

export type LineLintOptions = {
  /** Ignore this line sharing the same code as another line. */
  readonly ignoreDuplicatedCode?: boolean;

  /** Ignore this line sharing the same name as another line. */
  readonly ignoreDuplicatedName?: boolean;

  /** Ignore this line having no diagram entries. */
  readonly ignoreMissingDiagramEntries?: boolean;

  /** Ignore this line missing a code when others have one. */
  readonly ignoreMissingCode?: boolean;

  /** Ignore this line missing a color when others have one. */
  readonly ignoreMissingColor?: boolean;
};

export type LinesPageLineLintOptions = {
  /** Ignore this line not appearing on any lines page section. */
  readonly ignoreUnlistedLine?: boolean;

  /** Ignore this line appearing in multiple lines page sections. */
  readonly ignoreDuplicatedLine?: boolean;
};
