import type { DeltaData } from "../types";

export const numberOrNull = (v: unknown): number | null =>
  typeof v === "number" ? v : null;

export type Normalised = {
  security: any;
  architecture: any;
  maintainability: any;
  delta?: DeltaData;
  // security?: SecurityData;
  // architecture?: ArchitectureData;
};

export type SecurityData = {
  critical: number;
  high: number;
  medium: number;
  low: number;
};
