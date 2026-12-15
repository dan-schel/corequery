import type {
  AboutPageConfig,
  AssetConfig,
  FooterConfig,
  GetFiltersAndFeedsForStopConfig,
  LandingPageConfig,
  LineConfig,
  LinesPageConfig,
  StopConfig,
  TagsConfig,
  TerminologyConfig,
} from "@/server/config/types/index.js";
import type { Logger } from "@/server/logger/logger.js";
import type { GetCanonicalLinesServingStopConfig } from "@/server/config/types/get-canonical-lines-serving-stop-config.js";
import type { ServiceSourcesConfig } from "@/server/config/types/service-sources-config.js";
import type { GetViaStringForDepartureConfig } from "@/server/config/types/get-via-string-for-departure-config.js";

export type CorequeryConfig<CustomContextType = unknown> = {
  readonly logger: Logger;
  readonly port: number;
  readonly version: string;
  readonly assets: AssetConfig;
  readonly stops: readonly StopConfig[];
  readonly lines: readonly LineConfig[];
  readonly terminology: TerminologyConfig;
  readonly formatTimezone: string;
  readonly landingPage: LandingPageConfig;
  readonly footer: FooterConfig;
  readonly aboutPage: AboutPageConfig;
  readonly linesPage: LinesPageConfig;
  readonly tags: TagsConfig;
  readonly getCanonicalLinesServingStop: GetCanonicalLinesServingStopConfig;
  readonly getFiltersAndFeedsForStop: GetFiltersAndFeedsForStopConfig<CustomContextType>;
  readonly getViaStringForDeparture?: GetViaStringForDepartureConfig;
  readonly serviceSources: ServiceSourcesConfig;
  readonly custom: CustomContextType;
};
