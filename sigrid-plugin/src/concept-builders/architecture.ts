

import type { ArchitectureData } from "../normalise/shared";
import type { BuildResult } from "../types";
import type { ObservationConcept } from "../types/contract";
import { OBSERVATION_DISCLAIMER, formatNumber } from "./format";

type ArchitectureProps = {
  data: ArchitectureData;
  category: string; // remove if the contract has no category
  startDate?: string;
  endDate?: string;
};
type ConceptMeta = Pick<ArchitectureProps, "category">; // remove with the line above

// Dutch names for Sigrid's architecture characteristics; unknown keys are shown as-is.
const ARCHITECTURE_LABELS: Record<string, string> = {
  dataAccess: "Datatoegang",
  technologyStack: "Technologiestack",
  evolution: "Evolutie",
  communication: "Communicatie",
  structure: "Structuur",
  knowledge: "Kennis",
  teamStability: "Teamstabiliteit",
  componentCoupling: "Componentkoppeling",
  componentAdjacency: "Componentnabijheid",
  boundedEvolution: "Begrensde evolutie",
  componentFreshness: "Actualiteit van componenten",
  knowledgeAwareness: "Kennisspreiding",
  communicationCentralization: "Centralisatie van communicatie",
  technologyPrevalence: "Gangbaarheid van technologie",
  codeBreakdown: "Codeopbouw",
  componentCohesion: "Componentcohesie",
  dataCoupling: "Datakoppeling",
};

const architectureLabel = (key: string): string =>
  ARCHITECTURE_LABELS[key] ?? key;

// null means "not measured" (normalise turns Sigrid's 0 into null).
const architectureValue = (rating: number | null): string =>
  rating !== null ? formatNumber(rating) : "niet gemeten";

const ArchitectureChart = (ratings: ArchitectureData): ObservationConcept => {
  const entries = [
    ...Object.entries(ratings.subcharacteristics).map(
      ([key, rating]) => [key, "Subkenmerk", rating] as const,
    ),
    ...Object.entries(ratings.systemProperties).map(
      ([key, rating]) => [key, "Systeemeigenschap", rating] as const,
    ),
  ];

  const rows = [
    "### Architectuurkwaliteit",
    "",
    "| Kenmerk | Type | Rating |",
    "| --- | --- | ---: |",
    `| Architectuur | Totaal | ${architectureValue(ratings.architecture)} |`,
    ...entries.map(
      ([key, type, rating]) =>
        `| ${architectureLabel(key)} | ${type} | ${architectureValue(rating)} |`,
    ),
  ];

  if (entries.some(([, , rating]) => rating === null)) {
    rows.push(
      "",
      "*niet gemeten: Sigrid heeft hiervoor (nog) geen gegevens, bijvoorbeeld door te weinig historiek.*",
    );
  }

  return { text: rows.join("\n") }; 
};

const ArchitectureWrittenConcepts = (
  ratings: ArchitectureData,
  meta: ConceptMeta,
): ObservationConcept => {
  const lines = [
    ratings.architecture !== null
      ? `De architectuurrating van de teamsoftware is ${formatNumber(ratings.architecture)}.`
      : "Sigrid heeft (nog) geen architectuurrating voor de teamsoftware.",
  ];

  // Only measured properties count for the highest and lowest.
  const properties = Object.entries(ratings.systemProperties)
    .filter((entry): entry is [string, number] => entry[1] !== null)
    .sort((a, b) => b[1] - a[1]);

  const highest = properties[0];
  const lowest = properties[properties.length - 1];

  if (highest && lowest && properties.length > 1) {
    lines.push(
      `De hoogst gewaardeerde systeemeigenschap is ${architectureLabel(highest[0])} (${formatNumber(highest[1])}).`,
      `De laagst gewaardeerde systeemeigenschap is ${architectureLabel(lowest[0])} (${formatNumber(lowest[1])}).`,
    );
  }

  lines.push(OBSERVATION_DISCLAIMER);

  return { text: lines.join("\n\n"), ...meta }; // remove ...meta if no category
};

export const ArchitectureConcepts = (props: ArchitectureProps): BuildResult => {
  const meta: ConceptMeta = { category: props.category }; // remove if no category

  return {
    concepts: [
      ArchitectureChart(props.data),
      ArchitectureWrittenConcepts(props.data, meta),
    ],
    warnings: [],
  };
};
