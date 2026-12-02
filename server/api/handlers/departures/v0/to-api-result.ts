import type { DeparturesV0ApiDeparture } from "@/server/api/handlers/departures/v0/index.js";
import type { Corequery } from "@/server/corequery.js";
import type { Departure } from "@/server/data/index.js";

export async function toApiResult<CustomContextType>(
  app: Corequery<CustomContextType>,
  departure: Departure,
): Promise<DeparturesV0ApiDeparture> {
  const { service, movement } = departure;

  const vehicleMovementsOfInterest =
    await departure.getVehicleMovementsOfInterest(app.services);

  return {
    sourceId: service.sourceId,
    intrasourceId: service.intrasourceId,

    lineIds: service.lineIds,
    color: service.getColorHexCodes(),

    isCancelled: service.isCancelled,

    movement: {
      index: departure.movementIndex,
      positionId: movement.currentPositionId,

      timeType: movement.timeTypeRelevantToDeparturesAlgorithm,
      time: movement.timeRelevantToDeparturesAlgorithm.toString(),
      formerTime:
        movement.formerTimeRelevantToDeparturesAlgorithm?.toString() ?? null,
    },

    vehicleMovementsOfInterest: vehicleMovementsOfInterest.map((x) => ({
      stopId: x.stopId,
      isServicing: x.isServicing,
    })),
  };
}
