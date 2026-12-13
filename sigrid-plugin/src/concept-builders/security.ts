import type { BuildResult } from "../types";
import type { ObservationConcept } from "../types/contract";
import type { SecurityData } from "../normalise/shared";
import { OBSERVATION_DISCLAIMER, formatNumber } from "./format";

type SecurityProps = {
  data: SecurityData;
  startDate?: string;
  endDate?: string;
};

const SEVERITY_LABELS: Record<string, string> = {
  NONE: "Geen",
  LOW: "Laag",
  MEDIUM: "Gemiddeld",
  HIGH: "Hoog",
  CRITICAL: "Kritiek",
};

// Sigrid gives adherence as a fraction (0.82); show it as a percentage.
const percentage = (value: number | null): string =>
  value !== null ? `${Math.round(value * 100)}%` : "niet gemeten";

const rating = (value: number | null): string =>
  value !== null ? formatNumber(value) : "niet gemeten";

const SecurityChart = ({ data }: SecurityProps): ObservationConcept => {
  const rows = [
    "### Beveiligingskwaliteit (OWASP)",
    "",
    "| Onderdeel | Naleving | Hoogste ernst |",
    "| --- | ---: | --- |",
    `| **Totaal** | ${percentage(data.adherenceScore)} | rating ${rating(data.rating)} |`,
    ...data.categories.map(
      (category) =>
        `| ${category.name} | ${percentage(category.adherenceScore)} | ${SEVERITY_LABELS[category.maxSeverity] ?? category.maxSeverity} |`,
    ),
  ];

return { text: rows.join("\n"), type: "table" };
};

const SecurityWrittenConcepts = ({
  data,
}: SecurityProps): ObservationConcept => {
  const lines = [
    data.rating !== null
      ? `De beveiligingsrating van de teamsoftware is ${formatNumber(data.rating)}, met een naleving van ${percentage(data.adherenceScore)} van de OWASP-categorieën.`
      : "Sigrid heeft (nog) geen beveiligingsrating voor de teamsoftware.",
  ];

  const withProblems = data.categories.filter(
    (category) => category.maxSeverity !== "NONE",
  );

  if (withProblems.length > 0) {
    lines.push(
      `Er zijn problemen in ${withProblems.length} categorie(ën): ` +
        withProblems
          .map(
            (c) =>
              `${c.name} (${SEVERITY_LABELS[c.maxSeverity] ?? c.maxSeverity})`,
          )
          .join(", ") +
        ".",
    );
  }

  lines.push(OBSERVATION_DISCLAIMER);

  return { text: lines.join("\n\n"), type: "text" };
};

export const SecurityConcepts = (props: SecurityProps): BuildResult => {
  return {
    concepts: [SecurityChart(props), SecurityWrittenConcepts(props)],
    warnings: [],
  };
};
