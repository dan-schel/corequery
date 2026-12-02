import type { VehicleMovementsOfInterest } from "@/web/data/departure/frontend-departure";
import { itsOk, listifyAnd } from "@dan-schel/js-utils";

export class FrontendDepartureStoppingPatternFormatter {
  constructor(
    private readonly _vehicleMOIs: VehicleMovementsOfInterest,
    private readonly _originStopId: number,
    private readonly _picksUp: boolean,
    private readonly _getStopName: (stopId: number) => string,
  ) {
    if (this._vehicleMOIs.length < 1) throw new Error("Vehicle MOIs invalid.");

    const lastEntry = itsOk(this._vehicleMOIs[this._vehicleMOIs.length - 1]);
    if (!lastEntry.isServicing) throw new Error("Last vehicle MOI invalid.");
  }

  run() {
    if (this._isArrival()) {
      return `Arrival from ${this._getStopName(this._originStopId)}`;
    }

    if (this._picksUp === false) {
      return "Do not board - Not taking additional passengers";
    }

    const stops = this._vehicleMOIs.map((x, i) => ({
      name: this._getStopName(x.stopId),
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

    // Check for a semi-continuous run of express stops.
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
    return this._vehicleMOIs.length === 1;
  }
}
