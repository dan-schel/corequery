import type { DEPARTURES_V0 } from "@/shared/apis";
import type { TextColor } from "@/web/components/core/ColoredText";
import { FormattedServiceTimes } from "@/web/components/service-times/formatted-service-times";
import { FrontendDepartureVehicleMovementsOfInterest } from "@/web/data/departure/frontend-departure-vehicle-movements-of-interest";
import type { FrontendServiceTimeType } from "@/web/data/service/frontend-service-movement";
import type { ClientFodaSyncedResultOf } from "@/web/hooks/api/types";
import { CorequeryUrls } from "@/web/pages/corequery-urls";

type DepartureFromApi = ClientFodaSyncedResultOf<
  typeof DEPARTURES_V0
>["feeds"][number]["departures"][number];

type FrontendDepartureFields = {
  readonly sourceId: string;
  readonly intrasourceId: string;

  readonly lineIds: readonly number[];
  readonly color: TextColor | null;

  readonly isCancelled: boolean;

  readonly stopId: number;
  readonly positionId: number | null;
  readonly timeType: FrontendServiceTimeType;
  readonly time: Temporal.Instant;
  readonly formerTime: Temporal.Instant | null;
  readonly movementIndex: number;

  readonly vehicleMovementsOfInterest: FrontendDepartureVehicleMovementsOfInterest;
};

export class FrontendDeparture {
  readonly sourceId: string;
  readonly intrasourceId: string;

  readonly lineIds: readonly number[];
  readonly color: TextColor | null;

  readonly isCancelled: boolean;

  readonly stopId: number;
  readonly positionId: number | null;
  readonly timeType: FrontendServiceTimeType;
  readonly time: Temporal.Instant;
  readonly formerTime: Temporal.Instant | null;
  readonly movementIndex: number;

  readonly vehicleMovementsOfInterest: FrontendDepartureVehicleMovementsOfInterest;

  constructor(fields: FrontendDepartureFields) {
    this.sourceId = fields.sourceId;
    this.intrasourceId = fields.intrasourceId;

    this.lineIds = fields.lineIds;
    this.color = fields.color;

    this.isCancelled = fields.isCancelled;

    this.stopId = fields.stopId;
    this.positionId = fields.positionId;
    this.timeType = fields.timeType;
    this.time = fields.time;
    this.formerTime = fields.formerTime;
    this.movementIndex = fields.movementIndex;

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

  static wrap(stopId: number, departure: DepartureFromApi) {
    return new FrontendDeparture({
      sourceId: departure.sourceId,
      intrasourceId: departure.intrasourceId,

      lineIds: departure.lineIds,
      color: departure.color,

      isCancelled: departure.isCancelled,

      stopId,
      positionId: departure.movement.positionId ?? null,
      timeType: departure.movement.timeType,
      time: Temporal.Instant.from(departure.movement.time),
      formerTime:
        departure.movement.formerTime != null
          ? Temporal.Instant.from(departure.movement.formerTime)
          : null,
      movementIndex: departure.movement.index,

      vehicleMovementsOfInterest:
        new FrontendDepartureVehicleMovementsOfInterest(
          departure.vehicleMovementsOfInterest,
          departure.originStopId,
          departure.movement.picksUp,
        ),
    });
  }

  static wrapAll(
    stopId: number,
    departures: DepartureFromApi[] | null | undefined,
  ) {
    return departures?.map((x) => FrontendDeparture.wrap(stopId, x)) ?? [];
  }
}
