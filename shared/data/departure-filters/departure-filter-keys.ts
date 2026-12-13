// Keys the frontend and backend need to agree on implicitly, rather than
// synchronising them via FODA.

// ...because the FODA uses a shorthand for line and position filters.
export const automaticLineFilterKey = "line";
export const automaticPositionFilterKey = "position";

// ...because "Show arrivals" and  "Show drop off only services" filters are
// special in the UI, and get dedicated switches.
export const notArrivalsFilterKey = "not-arrival";
export const notDropOffOnlyFilterKey = "not-drop-off-only";
