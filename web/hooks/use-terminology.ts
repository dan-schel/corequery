import { useMemo } from "preact/hooks";
import { useFoundationalData } from "@/web/hooks/use-foundational-data";

// TODO: These need to be moved out of this hook and onto the FODA itself,
// because raw TS code sometimes need them (see the exported ones), not just
// components calling hooks.

const stopFormattingSchemes = {
  stop: (x: string) => x,
  station: (x: string) => `${x} Station`,
};

export const lineFormattingSchemes = {
  line: (x: string) => `${x} Line`,
  route: (x: string) => `Route ${x}`,
};

export const positionFormattingSchemes = {
  "platform": (x: string) => `Platform ${x}`,
  "track": (x: string) => `Track ${x}`,
  "bay": (x: string) => `Bay ${x}`,
  "wharf": (x: string) => `Wharf ${x}`,
  "wharf-and-side": (x: string) => `Wharf/Side ${x}`,
  "stand": (x: string) => `Stand ${x}`,
};

const pluralStopsTerms = {
  stop: "stops",
  station: "stations",
};

export const singularLineTerms = {
  line: "line",
  route: "route",
};

const pluralLinesTerms = {
  line: "lines",
  route: "routes",
};

export const singularServiceTerm = {
  service: "service",
  trip: "trip",
  train: "train",
  tram: "tram",
  bus: "bus",
};

export const pluralServicesTerms = {
  service: "services",
  trip: "trips",
  train: "trains",
  tram: "trams",
  bus: "buses",
};

const positionIndicatorHeaders = {
  "platform": "Platform",
  "track": "Track",
  "bay": "Bay",
  "wharf": "Wharf",
  "wharf-and-side": "Wharf/Side",
  "stand": "Stand",
};

export const singularPositionTerm = {
  "platform": "platform",
  "track": "track",
  "bay": "bay",
  "wharf": "wharf",
  "wharf-and-side": "wharf/side",
  "stand": "stand",
};
export const singularPositionTermCapitalised = positionIndicatorHeaders;

export function useTerminology() {
  const { foda } = useFoundationalData();

  return useMemo(() => {
    return {
      formatStop: stopFormattingSchemes[foda.terminology.stop],
      formatLine: lineFormattingSchemes[foda.terminology.line],
      formatPosition: positionFormattingSchemes[foda.terminology.stopPosition],
      pluralStopsTerm: pluralStopsTerms[foda.terminology.stop],
      pluralLinesTerm: pluralLinesTerms[foda.terminology.line],
      singularServiceTerm: singularServiceTerm[foda.terminology.service],
      pluralServicesTerm: pluralServicesTerms[foda.terminology.service],
      positionIndicatorHeader:
        positionIndicatorHeaders[foda.terminology.stopPosition],
    };
  }, [foda.terminology]);
}
