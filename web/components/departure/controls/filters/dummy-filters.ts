// TODO: Move this to the data folder somewhere.
export type FilterGroup = {
  readonly label: string;
  readonly items: readonly {
    readonly name: string;
    readonly labelWithinGroup: string;
    readonly filterExpression: string;
  }[];
};

// TODO: Where should these go?
export const noArrivalsFilterExpression = "!arr";
export const noSetDownOnlyFilterExpression = "!sdo";
export const defaultFilters = [
  noArrivalsFilterExpression,
  noSetDownOnlyFilterExpression,
];

// TODO: Use real filters!
export const dummyFilterGroups: readonly FilterGroup[] = [
  {
    label: "By airport",
    items: [
      {
        name: "Melbourne Tullamarine Airport",
        labelWithinGroup: "Melbourne Tullamarine",
        filterExpression: "airport:mel",
      },
      {
        name: "Sydney (Kingsford Smith) Airport",
        labelWithinGroup: "Sydney (Kingsford Smith)",
        filterExpression: "airport:syd",
      },
      {
        name: "Western Sydney International Airport",
        labelWithinGroup: "Western Sydney International",
        filterExpression: "airport:wsi",
      },
    ],
  },
  {
    label: "By printer ink cartridge",
    items: [
      {
        name: "Cyan ink",
        labelWithinGroup: "Cyan",
        filterExpression: "ink:c",
      },
      {
        name: "Magenta ink",
        labelWithinGroup: "Magenta",
        filterExpression: "ink:m",
      },
      {
        name: "Yellow ink",
        labelWithinGroup: "Yellow",
        filterExpression: "ink:y",
      },
      {
        name: "Black ink",
        labelWithinGroup: "Black",
        filterExpression: "ink:k",
      },
    ],
  },
];
