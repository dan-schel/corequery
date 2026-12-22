import type {
  LineDiagramEntryConfig,
  LineDiagramShapeConfig,
  LineDiagramStopTypeConfig,
} from "@/server/config/index.js";
import { type Color } from "@/server/data/color.js";
import {
  BranchLineDiagramShape,
  LinearLineDiagramShape,
  LoopLineDiagramShape,
  type LineDiagramShape,
} from "@/server/data/line/line-diagram-shape.js";
import { assertNever, unique } from "@dan-schel/js-utils";
import { extractStopsFromLineDiagramShape } from "@/server/config/helpers/extract-stops-from-line-diagram-shape.js";

const includedInStopListMapping: Record<LineDiagramStopTypeConfig, boolean> = {
  "regular": true,
  "always-express": false,
};

type LineDiagramEntryFields = {
  readonly name: string | null;
  readonly color: Color | null;
  readonly shape: LineDiagramShape;
};

export class LineDiagramEntry {
  readonly name: string | null;
  readonly color: Color | null;
  readonly shape: LineDiagramShape;

  constructor(fields: LineDiagramEntryFields) {
    this.name = fields.name;
    this.color = fields.color;
    this.shape = fields.shape;
  }

  static build(entryConfig: LineDiagramEntryConfig): LineDiagramEntry {
    return new LineDiagramEntry({
      name: entryConfig.name,
      color: entryConfig.color,
      shape: LineDiagramEntry._buildShape(entryConfig.shape),
    });
  }

  private static _buildShape(
    shapeConfig: LineDiagramShapeConfig,
  ): LineDiagramShape {
    if (shapeConfig.type === "linear") {
      return LinearLineDiagramShape.build(shapeConfig);
    } else if (shapeConfig.type === "branch") {
      return BranchLineDiagramShape.build(shapeConfig);
    } else if (shapeConfig.type === "loop") {
      return LoopLineDiagramShape.build(shapeConfig);
    } else {
      return assertNever(shapeConfig);
    }
  }

  getFallbackStopList() {
    return unique(
      extractStopsFromLineDiagramShape(this.shape)
        .filter((s) => includedInStopListMapping[s.type])
        .map((stop) => stop.stopId),
    );
  }

  with(newValues: Partial<LineDiagramEntryFields>): LineDiagramEntry {
    return new LineDiagramEntry({ ...this, ...newValues });
  }
}
