import type { ServicePosition } from "@/server/data/service/service-position.js";
import type { ServiceTimeType } from "@/server/data/service/service-time-type.js";

type ServiceOriginatingMovementFields = {
  readonly stopId: number;
  readonly originalPosition: ServicePosition | null;
  readonly currentPosition: ServicePosition | null;

  readonly departureTimeType: ServiceTimeType;
  readonly departureTime: Temporal.Instant;
  readonly formerDepartureTime: Temporal.Instant | null;
};

export class ServiceOriginatingMovement {
  readonly stopId: number;
  readonly originalPosition: ServicePosition | null;
  readonly currentPosition: ServicePosition | null;

  readonly departureTimeType: ServiceTimeType;
  readonly departureTime: Temporal.Instant;
  readonly formerDepartureTime: Temporal.Instant | null;

  constructor(fields: ServiceOriginatingMovementFields) {
    this.stopId = fields.stopId;
    this.originalPosition = fields.originalPosition;
    this.currentPosition = fields.currentPosition;

    this.departureTimeType = fields.departureTimeType;
    this.departureTime = fields.departureTime;
    this.formerDepartureTime = fields.formerDepartureTime;
  }

  with(
    fields: Partial<ServiceOriginatingMovementFields>,
  ): ServiceOriginatingMovement {
    return new ServiceOriginatingMovement({ ...this, ...fields });
  }

  get type() {
    return "originating" as const;
  }

  get isServicing() {
    return true as const;
  }

  get picksUp() {
    return true;
  }

  get dropsOff() {
    return false;
  }

  get isNonTerminal() {
    return false as const;
  }

  get timeTypeRelevantToDeparturesAlgorithm() {
    return this.departureTimeType;
  }

  get timeRelevantToDeparturesAlgorithm() {
    return this.departureTime;
  }

  get formerTimeRelevantToDeparturesAlgorithm() {
    return this.formerDepartureTime;
  }
}
