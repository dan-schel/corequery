import type { Service } from "@/server/data/service/service.js";
import type {
  ServiceMovement,
  ServiceServicingMovement,
} from "@/server/data/service/service-movement.js";
import type { ServiceRepository } from "@/server/data/service/service-repository.js";
import { itsOk } from "@dan-schel/js-utils";

type DepartureFields = {
  readonly service: Service;
  readonly movementIndex: number;
};

export class Departure {
  readonly service: Service;
  readonly movementIndex: number;

  readonly movement: ServiceServicingMovement;

  constructor(fields: DepartureFields) {
    this.service = fields.service;
    this.movementIndex = fields.movementIndex;

    const movement = this.service.movements[this.movementIndex];
    if (movement == null) throw new Error("Invalid movement index.");
    if (!movement.isServicing) throw new Error("Non servicing movement.");
    this.movement = movement;
  }

  with(fields: Partial<DepartureFields>): Departure {
    return new Departure({ ...this, ...fields });
  }

  async getVehicleMovementsOfInterest(
    services: ServiceRepository,
    { maxConnectionsToFollow = 3 }: { maxConnectionsToFollow?: number } = {},
  ): Promise<ServiceMovement[]> {
    let service = this.service;
    let movementIndex = this.movementIndex;
    let connectionsFollowed = 0;

    const seenServicedStops = new Set<number>();
    const result: ServiceMovement[] = [];

    while (true) {
      // "It's ok" because `this.movementIndex` is known to be valid per the
      // constructor, and otherwise `movementIndex` is fully controlled (safely)
      // by this method.
      const movement = itsOk(service.movements[movementIndex]);

      if (movement.isServicing) {
        if (seenServicedStops.has(movement.stopId)) break;
        seenServicedStops.add(movement.stopId);
      }

      result.push(movement);

      if (movementIndex < service.movements.length - 1) {
        movementIndex++;
        continue;
      }

      if (connectionsFollowed >= maxConnectionsToFollow) break;

      const nextService = await this.getNextServiceByVehicle(services);
      if (nextService == null) break;

      service = nextService;
      movementIndex = 0;
      connectionsFollowed++;
    }

    return result;
  }

  async getNextServiceByVehicle(
    services: ServiceRepository,
  ): Promise<Service | null> {
    if (this.service.nextServiceOfEntireVehicle == null) return null;

    const connection = this.service.nextServiceOfEntireVehicle;
    const sourceId = connection.otherServiceSourceId;
    const intrasourceId = connection.otherServiceIntrasourceId;
    const other = await services.requireService(sourceId, intrasourceId);

    // corequery-gtfs should break connections if the next service is cancelled,
    // so I don't think we'd ever hit this condition - at least, when using
    // corequery-gtfs! I guess it's just in case?
    return other.isCancelled ? null : other;
  }
}
