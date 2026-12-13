import { numberOrNull, type SecurityCategory, type SecurityData } from "./shared";

export const normaliseSecurity = (body: any): SecurityData | null => {
  const rating = numberOrNull(body?.rating);
  const adherenceScore = numberOrNull(body?.adherenceScore);

  const categories: SecurityCategory[] = [];
  if (Array.isArray(body?.categories)) {
    for (const category of body.categories) {
      if (typeof category?.name !== "string") continue;
      categories.push({
        name: category.name,
        adherenceScore: numberOrNull(category.adherenceScore),
        maxSeverity:
          typeof category.maxSeverity === "string"
            ? category.maxSeverity
            : "NONE",
      });
    }
  }

  if (rating === null && adherenceScore === null && categories.length === 0)
    return null;
  
  return { rating, adherenceScore, categories };
};
