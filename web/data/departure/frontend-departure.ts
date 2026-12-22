import type { DEPARTURES_V0 } from "@/shared/apis";
import type { TextColor } from "@/web/components/core/ColoredText";
import { FormattedServiceTimes } from "@/web/components/service-times/formatted-service-times";
import { FrontendDepartureStoppingPatternFormatter } from "@/web/data/departure/frontend-departure-stopping-pattern-formatter";
import type {
  FrontendServiceMovementPosition,
  FrontendServiceTimeType,
} from "@/web/data/service/frontend-service-movement";
import type { ClientFodaSyncedResultOf } from "@/web/hooks/api/types";
import { CorequeryUrls } from "@/web/pages/corequery-urls";

type DepartureFromApi = ClientFodaSyncedResultOf<
  typeof DEPARTURES_V0
>["feeds"][number]["departures"][number];

export type VehicleMovementsOfInterest =
  DepartureFromApi["vehicleMovementsOfInterest"];

type FrontendDepartureFields = {
  readonly sourceId: string;
  readonly intrasourceId: string;

  readonly primaryDestinationText: string;
  readonly secondaryDestinationText: string | null;

  readonly lineIds: readonly number[];
  readonly color: TextColor | null;

  readonly isCancelled: boolean;

  readonly movementIndex: number;
  readonly stopId: number;
  readonly position: FrontendServiceMovementPosition | null;
  readonly timeType: FrontendServiceTimeType;
  readonly time: Temporal.Instant;
  readonly formerTime: Temporal.Instant | null;
  readonly picksUp: boolean;

  readonly originStopId: number;
  readonly vehicleMovementsOfInterest: VehicleMovementsOfInterest;
};

export class FrontendDeparture {
  readonly sourceId: string;
  readonly intrasourceId: string;

  readonly primaryDestinationText: string;
  readonly secondaryDestinationText: string | null;

  readonly lineIds: readonly number[];
  readonly color: TextColor | null;

  readonly isCancelled: boolean;

  readonly movementIndex: number;
  readonly stopId: number;
  readonly position: FrontendServiceMovementPosition | null;
  readonly timeType: FrontendServiceTimeType;
  readonly time: Temporal.Instant;
  readonly formerTime: Temporal.Instant | null;
  readonly picksUp: boolean;

  readonly originStopId: number;
  readonly vehicleMovementsOfInterest: VehicleMovementsOfInterest;

  constructor(fields: FrontendDepartureFields) {
    this.sourceId = fields.sourceId;
    this.intrasourceId = fields.intrasourceId;

    this.primaryDestinationText = fields.primaryDestinationText;
    this.secondaryDestinationText = fields.secondaryDestinationText;

    this.lineIds = fields.lineIds;
    this.color = fields.color;

    this.isCancelled = fields.isCancelled;

    this.movementIndex = fields.movementIndex;
    this.stopId = fields.stopId;
    this.position = fields.position;
    this.timeType = fields.timeType;
    this.time = fields.time;
    this.formerTime = fields.formerTime;
    this.picksUp = fields.picksUp;

    this.originStopId = fields.originStopId;
    this.vehicleMovementsOfInterest = fields.vehicleMovementsOfInterest;
  }

  get servicePageUrl() {
    return CorequeryUrls.service(
      this.sourceId,
      this.intrasourceId,
      this.movementIndex,
    );
  }

  getFormattedTimes(now: Temporal.Instant, formatTimezone: string) {
    return FormattedServiceTimes.fromDeparture(this, now, formatTimezone);
  }

  getStoppingPatternFormatter(getStopName: (stopId: number) => string) {
    return new FrontendDepartureStoppingPatternFormatter(
      this.vehicleMovementsOfInterest,
      this.originStopId,
      this.picksUp,
      getStopName,
    );
  }

  static wrap(stopId: number, departure: DepartureFromApi) {
    return new FrontendDeparture({
      sourceId: departure.sourceId,
      intrasourceId: departure.intrasourceId,

      primaryDestinationText: departure.primaryDestinationText,
      secondaryDestinationText: departure.secondaryDestinationText,

      lineIds: departure.lineIds,
      color: departure.color,

      isCancelled: departure.isCancelled,

      movementIndex: departure.movement.index,
      stopId,
      position: departure.movement.position,
      timeType: departure.movement.timeType,
      time: Temporal.Instant.from(departure.movement.time),
      formerTime:
        departure.movement.formerTime != null
          ? Temporal.Instant.from(departure.movement.formerTime)
          : null,
      picksUp: departure.movement.picksUp,

      originStopId: departure.originStopId,
      vehicleMovementsOfInterest: departure.vehicleMovementsOfInterest,
    });
  }

  static wrapAll(
    stopId: number,
    departures: DepartureFromApi[] | null | undefined,
  ) {
    return departures?.map((x) => FrontendDeparture.wrap(stopId, x)) ?? [];
  }
}
