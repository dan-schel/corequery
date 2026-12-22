export type ServicePositionConfidence = "high" | "low";

export type ServicePosition = {
  readonly id: number;
  readonly confidence: ServicePositionConfidence;
};
