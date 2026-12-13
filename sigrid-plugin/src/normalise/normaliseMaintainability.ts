import { numberOrNull } from "./shared";
import type { MaintainabilityData } from "./shared";

export const normaliseMaintainability = (
  body: any,
): MaintainabilityData | null => {
  if (!Array.isArray(body?.allRatings)) return null;

  const data: MaintainabilityData = [];

  for (const entry of body.allRatings) {
    if (typeof entry?.maintainabilityDate !== "string") continue;
    if (Number.isNaN(new Date(entry.maintainabilityDate).getTime())) continue;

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

  if (data.length === 0) return null;

  return data;
};
