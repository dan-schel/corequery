export type DynamicPageSystem = {
  getPage: (systemPath: string | null) => Promise<DynamicPage | null>;
};

export type DynamicPage = {
  readonly title: string;
  readonly backSystemPath: string | null;
  readonly content: readonly DynamicPageElement[];
};

export type DynamicPageElement =
  | DynamicPageParagraph
  | DynamicPageButton
  | DynamicPageField
  | DynamicPageSection
  | DynamicPageAccordion;

export type DynamicPageParagraph = {
  readonly type: "paragraph";
  readonly text: string;
};

export type DynamicPageButton = {
  readonly type: "button";
  readonly text: string;
  readonly systemPath: string;
};

export type DynamicPageServiceButton = {
  readonly type: "service-button";
  readonly text: string;
  readonly intrasourceId: string;
};

export type DynamicPageField = {
  readonly type: "field";
  readonly key: string;
  readonly value: string;

  readonly valueStyle?: ValueStyle;
  readonly systemPath?: string | null;
};

export type DynamicPageSection = {
  readonly type: "section";
  readonly title: string;
  readonly content: DynamicPageElement[];
};

export type DynamicPageAccordion = {
  readonly type: "accordion";
  readonly sections: readonly {
    readonly title: string;
    readonly content: DynamicPageElement[];

    readonly value?: string | null;
    readonly valueStyle?: ValueStyle;
  }[];
};

export type ValueStyle =
  | "text"
  | "code"
  | "info-pill"
  | "error-pill"
  | "warning-pill"
  | "success-pill";
