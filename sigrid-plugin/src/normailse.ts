import { normaliseArchitecture } from "./normalise/architecture";
import normaliseDelta from "./normalise/normailseDelta";
import { normaliseSecurity } from "./normalise/security";
import type { Normalised } from "./normalise/shared";
import type { DeltaData, RequestType } from "./types";

type FetchedItem = { type: RequestType; body: unknown };

export const normalise = (items: FetchedItem[]) => {
  const warnings: string[] = [];
  const normalised: Normalised = {
    security: undefined,
    architecture: undefined,
    maintainability: undefined
  };

  for (const item of items) {
    console.log(item.type, item.body);
    switch (item.type) {
      case "delta-quality": {
        const clean = normaliseDelta(item.body);
        if (clean === null) warnings.push("incomplete-data");
        else normalised.delta = clean;
        break;
      }
      case "security": {
        const clean = normaliseSecurity(item.body);
        if (clean === null) warnings.push("incomplete-data");
        else normalised.security = clean;
        break;
      }
      case "architecture": {
        const clean = normaliseArchitecture(item.body);
        if (clean === null) warnings.push("incomplete-data");
        else normalised.architecture = clean;
        break;
      }
      // case "general": {
      //   const clean = normaliseMaintainability(item.body);
      //   if (clean === null) warnings.push("incomplete-data");
      //   else normalised.maintainability = clean;
      //   break;
      // }
    }
  }
  return { normalised, warnings };
};


