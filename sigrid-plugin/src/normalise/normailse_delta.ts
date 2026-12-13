import type { DeltaData } from "../types";
import { numberOrNull } from "./shared";


const normaliseDelta = (body: any): DeltaData | null => {
  const data: DeltaData = [
    {
      key: "systemRating",
      start: numberOrNull(body?.systemRatingAtStart),
      end: numberOrNull(body?.systemRatingAtEnd),
    },

    {
      key: "filesRating",
      start: numberOrNull(body?.filesRatingAtStart),
      end: numberOrNull(body?.filesRatingAtEnd),
    },

    {
      key: "duplication",
      start: numberOrNull(body?.duplication?.filesRiskProfileAtStart?.rating),
      end: numberOrNull(body?.duplication?.filesRiskProfileAtEnd?.rating),
    },

    {
      key: "unitSize",
      start: numberOrNull(body?.unitSize?.filesRiskProfileAtStart?.rating),
      end: numberOrNull(body?.unitSize?.filesRiskProfileAtEnd?.rating),
    },

    {
      key: "unitComplexity",
      start: numberOrNull(
        body?.unitComplexity?.filesRiskProfileAtStart?.rating,
      ),
      end: numberOrNull(body?.unitComplexity?.filesRiskProfileAtEnd?.rating),
    },

    {
      key: "unitInterfacing",
      start: numberOrNull(
        body?.unitInterfacing?.filesRiskProfileAtStart?.rating,
      ),
      end: numberOrNull(body?.unitInterfacing?.filesRiskProfileAtEnd?.rating),
    },

    {
      key: "moduleCoupling",
      start: numberOrNull(
        body?.moduleCoupling?.filesRiskProfileAtStart?.rating,
      ),
      end: numberOrNull(body?.moduleCoupling?.filesRiskProfileAtEnd?.rating),
    },
  ];


  // check if there is data otherwise returning null
  let hasValue = false;
  for (const m of data) {
    if (m.start !== null || m.end !== null) {
      hasValue = true;
      break;
    }
  }
  if (!hasValue) return null;
  else{return data};
};

export default normaliseDelta;