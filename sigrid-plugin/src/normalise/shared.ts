import type { DeltaData } from "../types";

export const numberOrNull = (v: unknown): number | null =>
  typeof v === "number" ? v : null;

export type Normalised = {
  delta?: DeltaData | undefined;
  security?: SecurityData | undefined;
  securityStart?: SecurityData | undefined;
  architecture?: ArchitectureData | undefined;
  architectureStart?: ArchitectureData | undefined;
  maintainability?: MaintainabilityData | undefined;
};

export type ArchitectureData = {
  architecture: number | null;
  subcharacteristics: Record<string, number | null>;
  systemProperties: Record<string, number | null>;
};

export const ratingOrNull = (value: unknown): number | null => {
  if (typeof value !== "number") return null;
  if (value <= 0) return null;
  return value;
};

export const cleanRatings = (arr: any) => {
  const result: Record<string, number | null> = {};

  for (const label in arr) {
    result[label] = ratingOrNull(arr[label]);
  }

  return result;
};

export type SecurityCategory = {
  name: string;
  adherenceScore: number | null;
  maxSeverity: string; 
};

export type SecurityData = {
  rating: number | null;
  adherenceScore: number | null;
  categories: SecurityCategory[];
};

export type MaintainabilityRating = {
  maintainabilityDate: string;
  maintainability: number | null;
  duplication: number | null;
  unitSize: number | null;
  unitComplexity: number | null;
  unitInterfacing: number | null;
  moduleCoupling: number | null;
  componentIndependence: number | null;
  componentEntanglement: number | null;
  volumeInLoc: number | null;
};
export type MaintainabilityData = MaintainabilityRating[];

