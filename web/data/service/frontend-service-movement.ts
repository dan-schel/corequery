import type { ServiceFromApi } from "@/web/data/service/frontend-service";
import { FormattedServiceTimes } from "@/web/components/service-times/formatted-service-times";
import { formatTime } from "@/web/data/time-formatting";

type ServiceMovementFromApi = ServiceFromApi["movements"][number];

export type FrontendServiceTimeType =
  "scheduled-time" | "provided-live-time" | "interpolated-live-time";

type FrontendServiceMovementType =
  "originating" | "regular" | "terminating" | "passing";

export type FrontendServiceMovementPosition = {
  readonly id: number;
  readonly confidence: "high" | "low";
};

type FrontendServiceTime = {
  readonly timeType: FrontendServiceTimeType;
  readonly time: Temporal.Instant;
  readonly formerTime: Temporal.Instant | null;
};

type FrontendServiceMovementFields = {
  readonly type: FrontendServiceMovementType;
  readonly stopId: number;
  readonly position: FrontendServiceMovementPosition | null;
  readonly arrival: FrontendServiceTime | null;
  readonly departure: FrontendServiceTime | null;
  readonly picksUp: boolean;
  readonly dropsOff: boolean;
};

export class FrontendServiceMovement {
  readonly type: FrontendServiceMovementType;
  readonly stopId: number;
  readonly position: FrontendServiceMovementPosition | null;
  readonly arrival: FrontendServiceTime | null;
  readonly departure: FrontendServiceTime | null;
  readonly picksUp: boolean;
  readonly dropsOff: boolean;

  constructor(fields: FrontendServiceMovementFields) {
    this.type = fields.type;
    this.stopId = fields.stopId;
    this.position = fields.position;
    this.arrival = fields.arrival;
    this.departure = fields.departure;
    this.picksUp = fields.picksUp;
    this.dropsOff = fields.dropsOff;
  }

  get isPassing() {
    return this.arrival == null && this.departure == null;
  }

  get servicePageTime() {
    const time = this.departure ?? this.arrival;
    if (time == null) {
      throw new Error("servicePageTime called on passing movement.");
    }

    return time;
  }

  getFormattedScheduledTime(formatTimezone: string) {
    const { time, formerTime } = this.servicePageTime;

    const scheduledTime = formerTime ?? time;

    const plainTime = scheduledTime
      .toZonedDateTimeISO(formatTimezone)
      .toPlainTime();

    return formatTime(plainTime);
  }

  getFormattedTimes(
    isCancelled: boolean,
    now: Temporal.Instant,
    formatTimezone: string,
  ) {
    return FormattedServiceTimes.fromServiceMovement(
      this,
      isCancelled,
      now,
      formatTimezone,
    );
  }

  static wrap(movement: ServiceMovementFromApi) {
    return new FrontendServiceMovement({
      type: movement.type,
      stopId: movement.stopId,
      position: movement.position,
      arrival: FrontendServiceMovement._wrapTime(movement.arrival),
      departure: FrontendServiceMovement._wrapTime(movement.departure),
      picksUp: movement.picksUp,
      dropsOff: movement.dropsOff,
    });
  }

  static wrapAll(movements: readonly ServiceMovementFromApi[]) {
    return movements.map((movement) => FrontendServiceMovement.wrap(movement));
  }

  private static _wrapTime(time: ServiceMovementFromApi["arrival"]) {
    if (time == null) return null;

    return {
      timeType: time.timeType,
      time: Temporal.Instant.from(time.time),
      formerTime:
        time.formerTime != null ? Temporal.Instant.from(time.formerTime) : null,
    };
  }
}
