import type {
  LintableConfig,
  LintIssue,
  LintOptions,
} from "@/server/config/linting/types.js";
import { IssueCollector } from "@/server/config/linting/utils/issue-collector.js";
import { lintLineConfig } from "@/server/config/linting/line/index.js";
import { lintLinesPageConfig } from "@/server/config/linting/lines-page/index.js";
import { lintStopConfig } from "@/server/config/linting/stop/index.js";

export function lintConfig<CustomContextType>(
  config: LintableConfig<CustomContextType>,
  options?: LintOptions,
): LintIssue[] {
  const issues = new IssueCollector();

  lintStopConfig(issues, config.stops, config.lines, options?.stops ?? {});

  lintLineConfig(issues, config.lines, config.stops, options?.lines ?? {});

  lintLinesPageConfig(
    issues,
    config.linesPage,
    config.lines,
    options?.linesPage ?? {},
  );

  return issues.getIssues();
}
