export type DynamicPageSystem = {
  getPage: (systemPath: string) => Promise<DynamicPage | null>;
};

export type DynamicPage = {
  readonly title: string;
  readonly content: readonly DynamicPageElement[];
};

export type DynamicPageElement =
  | DynamicPageAccordion
  | DynamicPageButton
  | DynamicPageFieldTable
  | DynamicPageParagraph
  | DynamicPageSection
  | DynamicPageServiceButton;

export type DynamicPageAccordion = {
  readonly type: "accordion";
  readonly sections: readonly {
    readonly title: string;
    readonly content: DynamicPageElement[];

    readonly value?: string | null;
    readonly valueStyle?: ValueStyle;
  }[];
};

export type DynamicPageButton = {
  readonly type: "button";
  readonly text: string;
  readonly systemPath: string;
};

export type DynamicPageFieldTable = {
  readonly type: "field-table";
  readonly fields: readonly {
    readonly key: string;
    readonly value: string;
    readonly valueStyle?: ValueStyle;
    readonly systemPath?: string | null;
  }[];
};

export type DynamicPageParagraph = {
  readonly type: "paragraph";
  readonly text: string;
  readonly isMarkdown?: boolean;
};

export type DynamicPageSection = {
  readonly type: "section";
  readonly title: string;
  readonly content: DynamicPageElement[];
};

export type DynamicPageServiceButton = {
  readonly type: "service-button";
  readonly text: string;
  readonly sourceId: string;
  readonly intrasourceId: string;
};

export type ValueStyle =
  | "text"
  | "code"
  | "info-pill"
  | "error-pill"
  | "warning-pill"
  | "success-pill";
