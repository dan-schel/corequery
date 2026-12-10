// TODO: Move this to the data folder somewhere.
export type FilterGroup = {
  readonly label: string;
  readonly items: readonly {
    readonly name: string;
    readonly labelWithinGroup: string;
    readonly filterExpression: string;
  }[];
};

// TODO: Use real filters!
export const dummyFilterGroups: readonly FilterGroup[] = [
  {
    label: "Example filters",
    items: [
      {
        name: "Example option A",
        labelWithinGroup: "Option A",
        filterExpression: "example:a",
      },
      {
        name: "Example option B",
        labelWithinGroup: "Option B",
        filterExpression: "example:b",
      },
    ],
  },
];
