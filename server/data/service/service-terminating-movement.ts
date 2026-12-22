import type { ServicePosition } from "@/server/data/service/service-position.js";
import type { ServiceTimeType } from "@/server/data/service/service-time-type.js";

type ServiceTerminatingMovementFields = {
  readonly stopId: number;
  readonly originalPosition: ServicePosition | null;
  readonly currentPosition: ServicePosition | null;

  readonly arrivalTimeType: ServiceTimeType;
  readonly arrivalTime: Temporal.Instant;
  readonly formerArrivalTime: Temporal.Instant | null;
};

export class ServiceTerminatingMovement {
  readonly stopId: number;
  readonly originalPosition: ServicePosition | null;
  readonly currentPosition: ServicePosition | null;

  readonly arrivalTimeType: ServiceTimeType;
  readonly arrivalTime: Temporal.Instant;
  readonly formerArrivalTime: Temporal.Instant | null;

  constructor(fields: ServiceTerminatingMovementFields) {
    this.stopId = fields.stopId;
    this.originalPosition = fields.originalPosition;
    this.currentPosition = fields.currentPosition;

    this.arrivalTimeType = fields.arrivalTimeType;
    this.arrivalTime = fields.arrivalTime;
    this.formerArrivalTime = fields.formerArrivalTime;
  }

  with(
    fields: Partial<ServiceTerminatingMovementFields>,
  ): ServiceTerminatingMovement {
    return new ServiceTerminatingMovement({ ...this, ...fields });
  }

  get type() {
    return "terminating" as const;
  }

  get isServicing() {
    return true as const;
  }

  get picksUp() {
    return false;
  }

  get dropsOff() {
    return true;
  }

  get isNonTerminal() {
    return false as const;
  }

  get timeTypeRelevantToDeparturesAlgorithm() {
    return this.arrivalTimeType;
  }

  get timeRelevantToDeparturesAlgorithm() {
    return this.arrivalTime;
  }

  get formerTimeRelevantToDeparturesAlgorithm() {
    return this.formerArrivalTime;
  }
}
