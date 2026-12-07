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
  | DynamicPageCodeBlock
  | DynamicPageFieldTable
  | DynamicPageParagraph
  | DynamicPageSection;

export type DynamicPageAccordion = {
  readonly type: "accordion";
  readonly sections: readonly {
    readonly title: string;
    readonly content: DynamicPageElement[];

    readonly value?: string | null;
    readonly valueStyle?: DynamicPageValueStyle;
  }[];
};

export type DynamicPageButton = {
  readonly type: "button";
  readonly text: string;
  readonly link: DynamicPageLink;
};

export type DynamicPageCodeBlock = {
  readonly type: "code-block";
  readonly text: string;
};

export type DynamicPageFieldTable = {
  readonly type: "field-table";
  readonly fields: readonly {
    readonly key: string;
    readonly value: string;
    readonly valueStyle?: DynamicPageValueStyle;
    readonly link?: DynamicPageLink | null;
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

export type DynamicPageLink =
  | { readonly type: "system-path"; readonly systemPath: string }
  | {
      readonly type: "service";
      readonly sourceId: string;
      readonly intrasourceId: string;
    };

export type DynamicPageValueStyle =
  | "text"
  | "code"
  | "info-pill"
  | "error-pill"
  | "warning-pill"
  | "success-pill";
