import { numberOrNull } from "./shared";
import type { MaintainabilityData } from "./shared";

export const normaliseMaintainability = (
  body: any,
): MaintainabilityData | null => {
  // 1. find the list of scans
  if (!Array.isArray(body?.allRatings)) return null;

  const data: MaintainabilityData = [];

  // 2. go through the scans one by one
  for (const entry of body.allRatings) {
    // skip entries without a usable date
    if (typeof entry?.maintainabilityDate !== "string") continue;
    if (Number.isNaN(new Date(entry.maintainabilityDate).getTime())) continue;

    // 3. keep the entry, with every number cleaned
    data.push({
      maintainabilityDate: entry.maintainabilityDate,
      maintainability: numberOrNull(entry.maintainability),
      duplication: numberOrNull(entry.duplication),
      unitSize: numberOrNull(entry.unitSize),
      unitComplexity: numberOrNull(entry.unitComplexity),
      unitInterfacing: numberOrNull(entry.unitInterfacing),
      moduleCoupling: numberOrNull(entry.moduleCoupling),
      componentIndependence: numberOrNull(entry.componentIndependence),
      componentEntanglement: numberOrNull(entry.componentEntanglement),
      volumeInLoc: numberOrNull(entry.volumeInLoc),
    });
  }

  // 4. nothing usable left
  if (data.length === 0) return null;

  return data;
};
