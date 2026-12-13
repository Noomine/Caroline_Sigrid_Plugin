import type { ObservationConcept } from "./contract";

export type RequestType =
  | "general"
  | "delta-quality"
  | "security"
  | "architecture";

export type DeltaMeasure = {
  key: string;
  start: number | null;
  end: number | null;
};

export type DeltaData = DeltaMeasure[];

export type BuildResult = {
  concepts: ObservationConcept[];
  warnings: string[];
};
