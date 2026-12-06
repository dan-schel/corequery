import { Tags } from "@/server/data/tags.js";
import type { ServiceMovement } from "@/server/data/service/service-movement.js";
import type { ServiceConnection } from "@/server/data/service/connection/service-connection.js";
import { EntireVehicleFormsServiceConnection } from "@/server/data/service/connection/entire-vehicle-forms-service-connection.js";
import { itsOk } from "@dan-schel/js-utils";
import { ServiceOriginatingMovement } from "@/server/data/service/service-originating-movement.js";
import { ServiceTerminatingMovement } from "@/server/data/service/service-terminating-movement.js";
import { getHexCodesForColor, type Color } from "@/server/data/color.js";
import type { ServiceRepository } from "@/server/data/service/service-repository.js";
import { ServicePassingMovement } from "@/server/data/service/service-passing-movement.js";
import { ServiceRegularMovement } from "@/server/data/service/service-regular-movement.js";

type ServiceLiveDataType = "scheduled" | "updated" | "added";

type ServiceFields = {
  readonly sourceId: string;
  readonly intrasourceId: string;

  readonly lineIds: readonly number[];
  readonly tags: Tags;
  readonly color: Color | null;

  readonly liveDataType: ServiceLiveDataType;
  readonly movements: readonly ServiceMovement[];
  readonly isCancelled: boolean;

  readonly connections: readonly ServiceConnection[];

  readonly debugPageSystemPath: string | null;
};

export class Service {
  readonly sourceId: string;
  readonly intrasourceId: string;

  readonly lineIds: readonly number[];
  readonly tags: Tags;
  readonly color: Color | null;

  readonly liveDataType: ServiceLiveDataType;
  readonly movements: readonly ServiceMovement[];
  readonly origination: ServiceOriginatingMovement;
  readonly termination: ServiceTerminatingMovement;
  readonly isCancelled: boolean;

  readonly connections: readonly ServiceConnection[];
  readonly previousServiceOfEntireVehicle: EntireVehicleFormsServiceConnection | null;
  readonly nextServiceOfEntireVehicle: EntireVehicleFormsServiceConnection | null;

  readonly debugPageSystemPath: string | null;

  constructor(fields: ServiceFields) {
    this.sourceId = fields.sourceId;
    this.intrasourceId = fields.intrasourceId;

    this.lineIds = fields.lineIds;
    this.tags = fields.tags;
    this.color = fields.color;

    this.liveDataType = fields.liveDataType;
    this.movements = fields.movements;
    this.isCancelled = fields.isCancelled;

    this.connections = fields.connections;

    if (this.movements.length < 2) throw new Error("Must have 2+ movements.");

    const origination = itsOk(this.movements[0]);
    const originOk = origination.type === "originating";
    if (!originOk) throw new Error("First movement of wrong type.");
    this.origination = origination;

    const termination = itsOk(this.movements.at(-1));
    const terminusOk = termination.type === "terminating";
    if (!terminusOk) throw new Error("Last movement of wrong type");
    this.termination = termination;

    const othersOk = this.movements.slice(1, -1).every((m) => m.isNonTerminal);
    if (!othersOk) throw new Error("Some terminal movements in wrong places.");

    this.previousServiceOfEntireVehicle =
      this.connections.find(
        (c): c is EntireVehicleFormsServiceConnection =>
          c.type === "entire-vehicle-forms-service" &&
          c.direction === "from-other",
      ) ?? null;

    this.nextServiceOfEntireVehicle =
      this.connections.find(
        (c): c is EntireVehicleFormsServiceConnection =>
          c.type === "entire-vehicle-forms-service" &&
          c.direction === "to-other",
      ) ?? null;

    this.debugPageSystemPath = fields.debugPageSystemPath;
  }

  with(fields: Partial<ServiceFields>): Service {
    return new Service({ ...this, ...fields });
  }

  async getNextServiceByVehicle(
    services: ServiceRepository,
  ): Promise<Service | null> {
    if (this.nextServiceOfEntireVehicle == null) return null;

    // We shouldn't need to check that the other service wasn't cancelled or
    // otherwise changed, because `corequery-gtfs` (or other service sources)
    // should break connections (i.e. not supply them to Corequery) in
    // situations where they no longer apply, e.g. due to realtime data updates.
    return await services.requireService(
      this.nextServiceOfEntireVehicle.otherServiceSourceId,
      this.nextServiceOfEntireVehicle.otherServiceIntrasourceId,
    );
  }

  getColorHexCodes() {
    return this.color != null ? getHexCodesForColor(this.color) : null;
  }

  static simple({
    id,
    stops,
    lineIds,
    previousServiceOfEntireVehicleId = null,
    nextServiceOfEntireVehicleId = null,
  }: {
    id: string;
    stops: { stopId: number; isServicing: boolean; time: Temporal.Instant }[];
    lineIds: number[];
    previousServiceOfEntireVehicleId?: string | null;
    nextServiceOfEntireVehicleId?: string | null;
  }) {
    // It's checked in the constructor, yes, but we have to validate here first
    // because we're about to rely on it below to form the movements.
    if (stops.length < 2) throw new Error("Cannot form service.");

    const origination = itsOk(stops[0]);
    const termination = itsOk(stops.at(-1));

    // Same with these checks.
    if (!origination.isServicing) throw new Error("First stop was passing.");
    if (!termination.isServicing) throw new Error("Last stop was passing.");

    const movements = [
      new ServiceOriginatingMovement({
        stopId: origination.stopId,
        originalPositionId: null,
        currentPositionId: null,

        departureTimeType: "scheduled-time" as const,
        departureTime: origination.time,
        formerDepartureTime: null,
      }),

      ...stops.slice(1, -1).map(({ stopId, isServicing, time }) => {
        if (!isServicing) return new ServicePassingMovement({ stopId });

        return new ServiceRegularMovement({
          stopId,
          originalPositionId: null,
          currentPositionId: null,

          arrivalTimeType: "scheduled-time" as const,
          arrivalTime: time,
          formerArrivalTime: null,

          departureTimeType: "scheduled-time" as const,
          departureTime: time,
          formerDepartureTime: null,

          picksUp: true,
          dropsOff: true,
        });
      }),

      new ServiceTerminatingMovement({
        stopId: termination.stopId,
        originalPositionId: null,
        currentPositionId: null,

        arrivalTimeType: "scheduled-time" as const,
        arrivalTime: termination.time,
        formerArrivalTime: null,
      }),
    ];

    const connections: EntireVehicleFormsServiceConnection[] = [];

    if (previousServiceOfEntireVehicleId != null) {
      connections.push(
        new EntireVehicleFormsServiceConnection({
          direction: "from-other",
          otherServiceSourceId: "test",
          otherServiceIntrasourceId: previousServiceOfEntireVehicleId,
        }),
      );
    }
    if (nextServiceOfEntireVehicleId != null) {
      connections.push(
        new EntireVehicleFormsServiceConnection({
          direction: "to-other",
          otherServiceSourceId: "test",
          otherServiceIntrasourceId: nextServiceOfEntireVehicleId,
        }),
      );
    }

    return new Service({
      sourceId: "test",
      intrasourceId: id,

      lineIds,
      tags: Tags.EMPTY,
      color: null,

      liveDataType: "scheduled",
      movements: movements,
      isCancelled: false,

      connections: connections,

      debugPageSystemPath: null,
    });
  }
}
