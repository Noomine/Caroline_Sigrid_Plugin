import { cleanRatings, numberOrNull, ratingOrNull, type ArchitectureData } from "./shared"

export const normaliseArchitecture = (body: any): ArchitectureData | null => {

  if (!body?.ratings) return null;

  const data = {
    architecture: ratingOrNull(body.ratings.architecture),
    subcharacteristics: cleanRatings(body.ratings.subcharacteristics),
    systemProperties: cleanRatings(body.ratings.systemProperties),
  };

  return data;
};





