import type {
  MaintainabilityData,
  MaintainabilityRating,
} from "../normalise/shared";
import type { BuildResult } from "../types";
import type { EvidencePeriod, ObservationConcept } from "../types/contract";
import { OBSERVATION_DISCLAIMER, formatNumber } from "./format";

type MaintainabilityProps = {
  data: MaintainabilityData;
  startDate: string;
  endDate: string;
};

type RatingField = Exclude<keyof MaintainabilityRating, "maintainabilityDate">;

const MAINTAINABILITY_COLUMNS: [RatingField, string][] = [
  ["maintainability", "Onderhoudbaarheid"],
  ["duplication", "Duplicatie"],
  ["unitSize", "Unitgrootte"],
  ["unitComplexity", "Unitcomplexiteit"],
  ["unitInterfacing", "Unitinterfaces"],
  ["moduleCoupling", "Modulekoppeling"],
  ["componentIndependence", "Componentonafhankelijkheid"],
  ["componentEntanglement", "Componentverstrengeling"],
  ["volumeInLoc", "Volume in LOC"],
];

export const MaintainabilityConcepts = ({
  data,
  startDate,
  endDate,
}: MaintainabilityProps): BuildResult => {
  // only measurements inside the window, oldest first
  const inWindow = data.filter((entry) => {
    const date = new Date(entry.maintainabilityDate);
    if (date < new Date(startDate)) return false;
    if (date > new Date(endDate)) return false;
    return true;
  });

  const ratings = inWindow.sort(
    (a, b) =>
      new Date(a.maintainabilityDate).getTime() -
      new Date(b.maintainabilityDate).getTime(),
  );

  const first = ratings[0];
  const last = ratings[ratings.length - 1];
  if (!first || !last) return { concepts: [], warnings: [] };

  const period: EvidencePeriod = {
    start: new Date(first.maintainabilityDate).toISOString(),
    end: new Date(last.maintainabilityDate).toISOString(),
  };

  // table
  const lines = [
    "### Onderhoudbaarheid per meting",
    "",
    `| Datum | ${MAINTAINABILITY_COLUMNS.map(([, label]) => label).join(" | ")} |`,
    `| --- | ${MAINTAINABILITY_COLUMNS.map(() => "---:").join(" | ")} |`,
  ];
  for (const entry of ratings) {
    const cells = MAINTAINABILITY_COLUMNS.map(([field]) =>
      formatNumber(entry[field]),
    );
    lines.push(`| ${entry.maintainabilityDate} | ${cells.join(" | ")} |`);
  }

  const chart: ObservationConcept = {
    text: lines.join("\n"),
    type: "table",
    period,
  };

  // written concept
  const sentences = [
    "De onderhoudbaarheid van de teamsoftware werd opgevolgd op basis van beschikbare Sigrid-metingen.",
  ];

  let sum = 0;
  let count = 0;
  let latest: MaintainabilityRating | undefined;
  for (const entry of ratings) {
    if (entry.maintainability === null) continue;
    sum += entry.maintainability;
    count += 1;
    latest = entry;
  }

  if (latest && count > 0) {
    sentences.push(
      `Bij de laatste meting (${latest.maintainabilityDate}) was de onderhoudbaarheid ${formatNumber(latest.maintainability)}.`,
      `De gemiddelde onderhoudbaarheid tussen ${startDate} en ${endDate} was ${formatNumber(sum / count)}.`,
    );
  }

  sentences.push(OBSERVATION_DISCLAIMER);

  const written: ObservationConcept = {
    text: sentences.join("\n\n"),
    type: "text",
    period,
  };

  return { concepts: [chart, written], warnings: [] };
};
