import type {
  BranchLineDiagramShapeConfig,
  LineDiagramStopConfig,
  LinearLineDiagramShapeConfig,
  LoopLineDiagramShapeConfig,
} from "@/server/config/index.js";

export type LineDiagramShape =
  LinearLineDiagramShape | BranchLineDiagramShape | LoopLineDiagramShape;

type LinearLineDiagramShapeFields = {
  readonly stops: readonly LineDiagramStopConfig[];
  readonly continuingAboveText: string | null;
  readonly continuingBelowText: string | null;
};

export class LinearLineDiagramShape {
  readonly type = "linear";

  readonly stops: readonly LineDiagramStopConfig[];
  readonly continuingAboveText: string | null;
  readonly continuingBelowText: string | null;

  constructor(fields: LinearLineDiagramShapeFields) {
    this.stops = fields.stops;
    this.continuingAboveText = fields.continuingAboveText;
    this.continuingBelowText = fields.continuingBelowText;
  }

  static build(config: LinearLineDiagramShapeConfig): LinearLineDiagramShape {
    return new LinearLineDiagramShape({
      stops: config.stops,
      continuingAboveText: config.continuingAboveText ?? null,
      continuingBelowText: config.continuingBelowText ?? null,
    });
  }
}

type BranchLineDiagramShapeFields = {
  readonly commonStops: readonly LineDiagramStopConfig[];
  readonly branchAStops: readonly LineDiagramStopConfig[];
  readonly branchBStops: readonly LineDiagramStopConfig[];
};

export class BranchLineDiagramShape {
  readonly type = "branch";

  readonly commonStops: readonly LineDiagramStopConfig[];
  readonly branchAStops: readonly LineDiagramStopConfig[];
  readonly branchBStops: readonly LineDiagramStopConfig[];

  constructor(fields: BranchLineDiagramShapeFields) {
    this.commonStops = fields.commonStops;
    this.branchAStops = fields.branchAStops;
    this.branchBStops = fields.branchBStops;
  }

  static build(config: BranchLineDiagramShapeConfig): BranchLineDiagramShape {
    return new BranchLineDiagramShape(config);
  }
}

type LoopLineDiagramShapeFields = {
  readonly loopLeftStops: readonly LineDiagramStopConfig[];
  readonly loopRightStops: readonly LineDiagramStopConfig[];
  readonly mainStops: readonly LineDiagramStopConfig[];
};

export class LoopLineDiagramShape {
  readonly type = "loop";

  readonly loopLeftStops: readonly LineDiagramStopConfig[];
  readonly loopRightStops: readonly LineDiagramStopConfig[];
  readonly mainStops: readonly LineDiagramStopConfig[];

  constructor(fields: LoopLineDiagramShapeFields) {
    this.loopLeftStops = fields.loopLeftStops;
    this.loopRightStops = fields.loopRightStops;
    this.mainStops = fields.mainStops;
  }

  static build(config: LoopLineDiagramShapeConfig): LoopLineDiagramShape {
    return new LoopLineDiagramShape(config);
  }
}
