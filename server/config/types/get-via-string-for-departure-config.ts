import type { Departure } from "@/server/data/service/departure.js";
import type { ServiceMovement } from "@/server/data/service/service-movement.js";

export type GetViaStringForDepartureConfig = (
  departure: Departure,
  vehicleMovementsOfInterest: readonly ServiceMovement[],
) => string | null;
