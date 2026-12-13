
// Delta Concepts (Quentin, #16908)

import type { BuildResult, DeltaData } from "../types";
import type { EvidencePeriod, ObservationConcept } from "../types/contract";
import { OBSERVATION_DISCLAIMER } from "./format";

type DeltaProps = {
  data: DeltaData; // was: OkResult
  startDate: string;
  endDate: string;
  type: string;
  category: string;
};

// "steeg met 0,3" / "daalde met 2,2" / "bleef gelijk"
const DeltaWording = (change: number): string => {
  if (change > 0) return `steeg met ${formatNumber(change)}`;
  if (change < 0) return `daalde met ${formatNumber(-change)}`;
  return "bleef gelijk";
};

const asNumber = (value: unknown): number | null =>
  typeof value === "number" && !Number.isNaN(value) ? value : null;

const LABELS: Record<string, string> = {
  systemRating: "Systeemrating",
  filesRating: "Bestandsrating",
  duplication: "Duplicatie",
  unitSize: "Unitgrootte",
  unitComplexity: "Unitcomplexiteit",
  unitInterfacing: "Unitinterfaces",
  moduleCoupling: "Modulekoppeling",
};

export const DeltaConcepts = (props: DeltaProps): BuildResult => {

  const evidencePeriod: EvidencePeriod = {
    start: new Date(props.startDate).toISOString(),
    end: new Date(props.endDate).toISOString(),
  };
  const periodText = `tussen ${props.startDate} en ${props.endDate}`;

  // label, start value, end value (null when Sigrid has no value)
  const measures: [string, number | null, number | null][] = props.data.map(
    ({ key, start, end }) => [LABELS[key] ?? key, start, end],
  );

  // No values at all (the "empty" scenario): skip this section with a warning.
  if (measures.every(([, start, end]) => start === null && end === null)) {
    return { concepts: [], warnings: ["incomplete-data"] };
  }

  const rows = [
    "### Verandering van de codekwaliteit",
    "",
    `| Kenmerk | ${props.startDate} | ${props.endDate} | Verandering |`,
    "| --- | ---: | ---: | ---: |",
  ];
  const sentences: string[] = [];

  for (const [label, start, end] of measures) {
    const change = start !== null && end !== null ? end - start : null;

    rows.push(
      `| ${label} | ${start === null ? "n.v.t." : formatNumber(start)} | ${end === null ? "n.v.t." : formatNumber(end)} | ${change === null ? "n.v.t." : formatNumber(change)} |`,
    );

    if (change !== null) {
      sentences.push(`- ${label} ${DeltaWording(change)} ${periodText}.`);
    }
  }

  if (measures.some(([, start, end]) => start === null || end === null)) {
    rows.push(
      "",
      "*n.v.t.: Sigrid heeft op die datum geen waarde voor dit kenmerk, bijvoorbeeld omdat de code toen nog niet bestond of niet gewijzigd werd.*",
    );
  }

  const chart: ObservationConcept = {
    text: rows.join("\n"),
    period: evidencePeriod,
  };
  const writtenConcept: ObservationConcept = {
    text: [
      "Verandering van de codekwaliteit van het team:",
      "",
      ...(sentences.length > 0
        ? sentences
        : [`- Er zijn geen vergelijkbare metingen ${periodText}.`]),
      "",
      OBSERVATION_DISCLAIMER,
    ].join("\n"),
    period: evidencePeriod,
  };

  return { concepts: [chart, writtenConcept], warnings: [] };
};

function formatNumber(change: number) {
  throw new Error("Function not implemented.");
}
