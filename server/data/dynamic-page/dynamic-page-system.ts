export type DynamicPageSystem = {
  getPage: (systemPath: string | null) => Promise<DynamicPage | null>;
};

export type DynamicPage = {
  readonly title: string;
  readonly backSystemPath: string | null;
  readonly content: readonly DynamicPageSection[];
};

export type DynamicPageSection =
  | {
      readonly type: "section";
      readonly title: string;
      readonly content: DynamicPageStructure[];
    }
  | DynamicPageStructure;

export type DynamicPageStructure =
  | {
      readonly type: "accordion";
      readonly sections: readonly {
        readonly title: string;
        readonly value?: string | null;
        readonly valueStyle?:
          | "text"
          | "code"
          | "info-pill"
          | "error-pill"
          | "warning-pill"
          | "success-pill";
        readonly content: DynamicPageElement[];
      }[];
    }
  | DynamicPageElement;

export type DynamicPageElement =
  | {
      readonly type: "paragraph";
      readonly text: string;
    }
  | {
      readonly type: "link";
      readonly text: string;
      readonly systemPath: string;
    }
  | {
      readonly type: "field";
      readonly key: string;
      readonly value: string;
      readonly valueStyle?:
        | "text"
        | "code"
        | "info-pill"
        | "error-pill"
        | "warning-pill"
        | "success-pill";
      readonly systemPath?: string | null;
    };
