import type { RequestType } from "./types";

type FetchedItem = { type: RequestType; body: unknown };

const normaliseDelta = (body: any) => {
  if (typeof body.systemRatingAtStart !== "number") return null; 
  if (typeof body.systemRatingAtEnd !== "number") return null;
};

export const normalise = (data: FetchedItem[]) => {
  const warnings: string[] = [];
  const normalised: { delta?: { start: number; end: number } | undefined } = {};

  for (const item of data) {
    if (item.type === "delta-quality") {
      const clean = normaliseDelta(item.body);
      if (clean === null) warnings.push("incomplete-data");
      else normalised.delta = clean;
    }
    // other types go here later, one `if` each
  }

  return { normalised, warnings };
};