import { normaliseArchitecture } from "./normalise/normaliseArchitecture";
import normaliseDelta from "./normalise/normaliseDelta";
import { normaliseMaintainability } from "./normalise/normaliseMaintainability";
import { normaliseSecurity } from "./normalise/normaliseSecurity";
import type { Normalised } from "./normalise/shared";
import type { DeltaData, RequestType } from "./types";

type FetchedItem = {
  type: RequestType;
  body: unknown;
  isStartSnapshot: boolean;
};

export const normalise = (items: FetchedItem[]) => {
  const warnings: string[] = [];
  const normalised: Normalised = {};

  for (const item of items) {
    switch (item.type) {
      case "delta-quality": {
        const clean = normaliseDelta(item.body);
        if (clean === null) warnings.push("incomplete-data");
        else normalised.delta = clean;
        break;
      }
      case "security": {
        const clean = normaliseSecurity(item.body);
        if (clean === null) {
          warnings.push("incomplete-data");
          break;
        }
        if (item.isStartSnapshot) normalised.securityStart = clean;
        else normalised.security = clean;
        break;
      }
      case "architecture": {
        const clean = normaliseArchitecture(item.body);
        if (clean === null) {
          warnings.push("incomplete-data");
          break;
        }
        if (item.isStartSnapshot) normalised.architectureStart = clean;
        else normalised.architecture = clean;
        break;
      }

      case "general": {
        const clean = normaliseMaintainability(item.body);
        if (clean === null) warnings.push("incomplete-data");
        else normalised.maintainability = clean;
        break;
      }
    }
  }
  return { normalised, warnings };
};


