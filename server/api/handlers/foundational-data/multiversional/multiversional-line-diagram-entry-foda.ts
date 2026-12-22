import type { LineDiagramEntry } from "@/server/data/line/line-diagram-entry.js";
import type { lineDiagramEntryFodaSchema as lineDiagramEntryFodaV1Schema } from "@/shared/apis/foundational-data/v1/foundational-data.js";
import type z from "zod";
import { getHexCodesForColor } from "@/server/data/color.js";
import type { JsonSerializable } from "@/server/api/handlers/foundational-data/multiversional/json-serializable.js";
import type { LineDiagramShape } from "@/server/data/line/line-diagram-shape.js";
import { assertNever } from "@dan-schel/js-utils";

export class MultiversionalLineDiagramEntryFoda {
  constructor(
    readonly obj: ReturnType<
      typeof MultiversionalLineDiagramEntryFoda._buildObj
    >,
  ) {}

  static build(diagram: LineDiagramEntry) {
    return new MultiversionalLineDiagramEntryFoda(
      MultiversionalLineDiagramEntryFoda._buildObj(diagram),
    );
  }

  private static _buildObj(diagram: LineDiagramEntry) {
    return {
      name: diagram.name,
      color: diagram.color != null ? getHexCodesForColor(diagram.color) : null,
      shape: MultiversionalLineDiagramEntryFoda._buildShapeObj(diagram.shape),
    } satisfies JsonSerializable;
  }

  private static _buildShapeObj(shape: LineDiagramShape) {
    if (shape.type === "linear") {
      return {
        type: "linear" as const,
        stops: shape.stops,
        continuingAboveLines: shape.continuingAboveLines,
        continuingBelowLines: shape.continuingBelowLines,
      };
    } else if (shape.type === "branch") {
      return {
        type: "branch" as const,
        commonStops: shape.commonStops,
        branchAStops: shape.branchAStops,
        branchBStops: shape.branchBStops,
      };
    } else if (shape.type === "loop") {
      return {
        type: "loop" as const,
        loopLeftStops: shape.loopLeftStops,
        loopRightStops: shape.loopRightStops,
        mainStops: shape.mainStops,
      };
    } else {
      return assertNever(shape);
    }
  }

  toFodaV1(): z.input<typeof lineDiagramEntryFodaV1Schema> {
    // So there's a mismatch between how the config creates line diagrams, with
    // its "shape" field, and how the FODA schema doesn't have a "shape" field,
    // it's all just dumped at the top level. This wasn't intentional, I decided
    // on the schema first, and then when I got around to implementing the
    // config I preferred having a "shape" field, as name and color are common.
    //
    // But, to be fair, maybe it's a good thing? This means if we change other
    // fields (not just the shape), it can be a new "type" in the FODA, and then
    // the frontend gracefully falls back to the fallbackStopList, instead of
    // requiring a breaking change to the FODA schema.
    return {
      name: this.obj.name,
      color: this.obj.color,
      ...this.obj.shape,
    };
  }
}
