import type { DEPARTURES_V0 } from "@/shared/apis";
import type { ClientFodaSyncedResultOf } from "@/web/hooks/api/types";
import { itsOk, listifyAnd } from "@dan-schel/js-utils";

type VehicleMovementsOfInterestFromApi = ClientFodaSyncedResultOf<
  typeof DEPARTURES_V0
>["feeds"][number]["departures"][number]["vehicleMovementsOfInterest"][number];

export class FrontendDepartureVehicleMovementsOfInterest {
  constructor(
    private readonly _raw: readonly VehicleMovementsOfInterestFromApi[],
  ) {
    if (this._raw.length < 1) throw new Error("Length must be 1+.");

    const lastEntry = itsOk(this._raw[this._raw.length - 1]);
    if (!lastEntry.isServicing) throw new Error("Last stop must be servicing.");
  }

  getPrimaryDestinationString(getStopName: (stopId: number) => string) {
    if (this._isArrival()) return "Arrival";

    const lastStopId = itsOk(this._raw[this._raw.length - 1]).stopId;
    return getStopName(lastStopId);
  }

  getStoppingPatternString(getStopName: (stopId: number) => string) {
    // TODO: The API needs to return the origin stop ID.
    // if (this._isArrival()) {
    //   return `Arrival from ${getStopName(departure.pattern.origin.stop)}`;
    // }

    // TODO: The API needs to return the picksUp and dropsOff values for the
    // "perspective" movement.
    // if (!departure.perspective.picksUp) {
    //   return "Do not board - Not taking additional passengers";
    // }

    const stops = this._raw.map((x, i) => ({
      name: getStopName(x.stopId),
      express: !x.isServicing,
      index: i,
    }));

    const served = stops.slice(1).filter((s) => !s.express);
    const express = stops.slice(1).filter((s) => s.express);

    if (served.length > 0 && served.length <= 3) {
      return `Stops at ${listifyAnd(served.map((s) => s.name))} only`;
    } else if (express.length > 0 && express.length <= 3) {
      return `Skips ${listifyAnd(express.map((s) => s.name))}`;
    } else if (stops.every((s) => !s.express)) {
      const lastStop = itsOk(stops[stops.length - 1]);
      return `Stops all stations to ${lastStop.name}`;
    }

    // Check for a (semi-)continuous run of express stops.
    const lastBeforeExpress = Math.min(...express.map((x) => x.index)) - 1;
    const firstAfterExpress = Math.max(...express.map((x) => x.index)) + 1;
    const servedInExpressSection = stops
      .slice(lastBeforeExpress, firstAfterExpress + 1)
      .filter((x) => !x.express);

    if (
      servedInExpressSection.length >= 2 &&
      servedInExpressSection.length <= 4
    ) {
      return `Express ${servedInExpressSection.map((x) => x.name).join(" → ")}`;
    }

    // Otherwise we give up.
    return "Limited express";
  }

  private _isArrival() {
    return this._raw.length === 1;
  }
}
