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
        // If the service is stopping at a stop it's already stopped at before,
        // the PREVIOUS stop it stopped at is the last "interesting" one, so
        // we'll break here.
        if (seenServicedStops.has(movement.stopId)) {
          // But, in the weird situation where we haven't actually seen any
          // other stops except this one, i.e. the departure was for stop A, and
          // the next servicing stop is stop A again, then we wouldn't want to
          // just return a result of length 1.
          //
          // Length 1 would mean this service is just an arrival, which
          // terminates here and doesn't continue, but that's not true for this
          // service. This service is gonna continue... back to here... somehow.
          if (seenServicedStops.size === 1) {
            result.push(movement);
          }

          break;
        }
        seenServicedStops.add(movement.stopId);
      }

      result.push(movement);

      if (movementIndex < service.movements.length - 1) {
        movementIndex++;
        continue;
      }

      if (connectionsFollowed >= maxConnectionsToFollow) break;

      const nextService = await service.getNextServiceByVehicle(services);
      if (nextService == null) break;

      movementIndex = 1;
      service = nextService;
      connectionsFollowed++;
    }

    // Trim back to the last servicing movement.
    while (result.at(-1)?.isServicing === false) {
      result.pop();
    }

    return result;
  }
}
