import type { CorequeryConfig } from "@/server/config/config.js";
import { serverFolderPath } from "@/server/dirname.js";
import { env } from "@/server/env.js";
import { WebServer } from "@/server/web-server/web-server.js";
import { StopCollection } from "@/server/data/stop/stop-collection.js";
import { LineCollection } from "@/server/data/line/line-collection.js";
import type {
  AboutPageConfig,
  FooterConfig,
  LandingPageConfig,
  TerminologyConfig,
  GetViaStringForDepartureConfig,
} from "@/server/config/index.js";
import { getCorequeryPackageVersion } from "@/server/get-corequery-package-version.js";
import type { Logger } from "@/server/logger/logger.js";
import { ServiceRepository } from "@/server/data/service/service-repository.js";
import { MultiversionalFoda } from "@/server/api/handlers/foundational-data/multiversional/multiversional-foda.js";
import { DepartureFilters } from "@/server/data/departure-filters/index.js";

export type CorequeryConfigBuilder<CustomContextType> = (
  corequery: Corequery<CustomContextType>,
) => CorequeryConfig<CustomContextType>;

export class Corequery<CustomContextType = unknown> {
  private readonly _config: CorequeryConfig<CustomContextType>;
  private readonly _webServer: WebServer<CustomContextType>;

  readonly log: Logger;
  readonly serverVersion: string;
  private _corequeryPackageVersion: string | null;
  private _frontendVersion: string | null;

  readonly stops: StopCollection;
  readonly lines: LineCollection;
  readonly services: ServiceRepository;
  readonly departureFilters: DepartureFilters<CustomContextType>;

  // I'm happy just exposing the config for now. Can be migrated to full classes
  // if and when we want to add helper methods.
  readonly landingPageConfig: LandingPageConfig;
  readonly footerConfig: FooterConfig;
  readonly aboutPageConfig: AboutPageConfig;
  readonly terminologyConfig: TerminologyConfig;
  readonly formatTimezone: string;
  readonly getViaStringForDeparture: GetViaStringForDepartureConfig;

  readonly custom: CustomContextType;

  readonly foda: MultiversionalFoda;

  constructor(configBuilder: CorequeryConfigBuilder<CustomContextType>) {
    this._config = configBuilder(this);

    this._webServer = new WebServer(
      this,
      this._config.port,
      this._config.assets,
      env.COREQUERY_HOT_RELOAD ? "vite-middleware" : "dist-folder",
      serverFolderPath,
    );

    this.log = this._config.logger;
    this.serverVersion = this._config.version;

    // Currently fetched async during start().
    this._corequeryPackageVersion = null;

    // Only known after assets are prepared, during start().
    this._frontendVersion = null;

    this.stops = StopCollection.build(
      this._config.stops,
      this._config.tags.stopTagSuccession,
      this._config.getCanonicalLinesServingStop,
      this._config.getDepartureFiltersForStop,
      this._config.getDefaultDepartureFeedsForStop,
    );
    this.lines = LineCollection.build(
      this._config.lines,
      this._config.tags.lineTagSuccession,
    );
    this.services = ServiceRepository.build(this._config.serviceSources);
    this.departureFilters = DepartureFilters.build(
      this,
      this._config.customDepartureFilterTypes ?? [],
    );

    this.landingPageConfig = this._config.landingPage;
    this.footerConfig = this._config.footer;
    this.aboutPageConfig = this._config.aboutPage;
    this.terminologyConfig = this._config.terminology;
    this.formatTimezone = this._config.formatTimezone;
    this.getViaStringForDeparture =
      this._config.getViaStringForDeparture ?? (() => null);

    this.custom = this._config.custom;

    // Right now, FODA is completely static (it only changes if the server
    // config changes) and relies purely on the data which is already available
    // above. Because of that, I'm able to construct it here and memoize it for
    // the life of the server. If that ever changes, and it may (this is why the
    // FODA hash is NOT based on the server version, and it actually calculated
    // from the data itself - in case it becomes dynamic in the future), then
    // this strategy won't work anymore. I'll still want to find a way to
    // memoize the FODA though, so that the hash is only recalculated when the
    // FODA actually changes, instead of on every API request.
    this.foda = MultiversionalFoda.build(this);
  }

  getCorequeryPackageVersion() {
    if (this._corequeryPackageVersion == null) {
      throw new Error("Call start() first.");
    }
    return this._corequeryPackageVersion;
  }

  getFrontendVersion() {
    if (this._frontendVersion == null) {
      throw new Error("Call start() first.");
    }
    return this._frontendVersion;
  }

  async start() {
    this._corequeryPackageVersion = await getCorequeryPackageVersion();

    await this._webServer.prepareAssets();
    this._frontendVersion = this._webServer.getFrontendVersion();

    this.log.general.starting(
      this._config.assets.appName,
      this.serverVersion,
      this.getFrontendVersion(),
      this.getCorequeryPackageVersion(),
    );

    await this._webServer.start();
  }
}
