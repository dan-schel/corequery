import type { DeparturesV0ApiDeparture } from "@/server/api/handlers/departures/v0/index.js";
import type { Corequery } from "@/server/corequery.js";
import type { Departure } from "@/server/data/index.js";
import { itsOk } from "@dan-schel/js-utils";

export async function toApiResult<CustomContextType>(
  app: Corequery<CustomContextType>,
  dep: Departure,
): Promise<DeparturesV0ApiDeparture> {
  const { service, movement, movementIndex } = dep;

  const vehicleMOIs = await dep.getVehicleMovementsOfInterest(app.services);

  // The departure movement itself should always be the first stop, so this
  // shouldn't be possible.
  if (vehicleMOIs.length === 0) throw new Error();

  const lastStopOfInterest = itsOk(vehicleMOIs.at(-1)).stopId;
  const lastStopOfInterestName = app.stops.require(lastStopOfInterest).name;
  const isArrival = vehicleMOIs.length === 1;

  return {
    sourceId: service.sourceId,
    intrasourceId: service.intrasourceId,

    primaryDestinationText: isArrival ? "Arrival" : lastStopOfInterestName,
    secondaryDestinationText: app.getViaStringForDeparture(dep, vehicleMOIs),

    lineIds: service.lineIds,
    color: service.getColorHexCodes(),

    isCancelled: service.isCancelled,

    movement: {
      index: movementIndex,
      positionId: movement.currentPositionId,

      timeType: movement.timeTypeRelevantToDeparturesAlgorithm,
      time: movement.timeRelevantToDeparturesAlgorithm.toString(),
      formerTime:
        movement.formerTimeRelevantToDeparturesAlgorithm?.toString() ?? null,

      // Note that the value of `picksUp` would erroneously be false for
      // terminating movements for services which continue, though in reality,
      // those services are always filtered out (by `corequery-gtfs`, regardless
      // of filter), so it's a non issue.
      //
      // Drops off isn't currently needed by the frontend for any reason. If we
      // decide to add `dropsOff` later, the same issue (but in reverse) for
      // originating movements of services which formed from a continuing
      // service would apply (it would be false, even though that originating
      // movement is actually kinda a regular movement when you consider the
      // services as being "joined").
      picksUp: movement.picksUp,
    },

    originStopId: service.origination.stopId,
    vehicleMovementsOfInterest: vehicleMOIs.map((x) => ({
      stopId: x.stopId,
      isServicing: x.isServicing,
    })),
  };
}
