import type { SecurityData, ArchitectureData } from "../normalise/shared";
import type { DeltaData, BuildResult } from "../types";
import type { EvidencePeriod, ObservationConcept } from "../types/contract";
import { ArchitectureConcepts, architectureLabel } from "./architecture";
import { DeltaConcepts } from "./deltaConcepts";
import { formatNumber } from "./format";
import { SecurityConcepts } from "./security";

type EverythingProps = {
  delta: DeltaData;
  security: SecurityData;
  securityStart: SecurityData;
  architecture: ArchitectureData;
  architectureStart: ArchitectureData;
  startDate: string;
  endDate: string;
};

export const EverythingConcepts = (props: EverythingProps): BuildResult => {
  //period
  const evidencePeriod: EvidencePeriod = {
    start: new Date(props.startDate).toISOString(),
    end: new Date(props.endDate).toISOString(),
  };

  // delta quality
  const deltaConcepts: ObservationConcept[] = DeltaConcepts({
    data: props.delta,
    startDate: props.startDate,
    endDate: props.endDate,
    type: "",
  }).concepts;

  // security
  const securityRows: string[] = [
    "### Verandering van de beveiliging",
    "",
    `| Kenmerk | ${props.startDate} | ${props.endDate} | Verandering |`,
    "| --- | ---: | ---: | ---: |",
  ];

  // rating
  let ratingChange = "n.v.t.";
  if (props.securityStart.rating !== null && props.security.rating !== null) {
    ratingChange = formatNumber(
      props.security.rating - props.securityStart.rating,
    );
  }
  securityRows.push(
    `| Rating | ${formatNumber(props.securityStart.rating)} | ${formatNumber(props.security.rating)} | ${ratingChange} |`,
  );

  // adherence (Sigrid gives a fraction, shown as a percentage)
  let adherenceStart = "n.v.t.";
  let adherenceEnd = "n.v.t.";
  let adherenceChange = "n.v.t.";
  if (props.securityStart.adherenceScore !== null) {
    adherenceStart = `${Math.round(props.securityStart.adherenceScore * 100)}%`;
  }
  if (props.security.adherenceScore !== null) {
    adherenceEnd = `${Math.round(props.security.adherenceScore * 100)}%`;
  }
  if (
    props.securityStart.adherenceScore !== null &&
    props.security.adherenceScore !== null
  ) {
    const difference =
      props.security.adherenceScore - props.securityStart.adherenceScore;
    adherenceChange = `${Math.round(difference * 100)}%`;
  }
  securityRows.push(
    `| Naleving | ${adherenceStart} | ${adherenceEnd} | ${adherenceChange} |`,
  );

  
  //architecture
  const architectureRows: string[] = [
    "### Verandering van de architectuur",
    "",
    `| Kenmerk | ${props.startDate} | ${props.endDate} | Verandering |`,
    "| --- | ---: | ---: | ---: |",
  ];

  let architectureChange = "n.v.t.";
  if (
    props.architectureStart.architecture !== null &&
    props.architecture.architecture !== null
  ) {
    architectureChange = formatNumber(
      props.architecture.architecture - props.architectureStart.architecture,
    );
  }
  architectureRows.push(
    `| Architectuur | ${formatNumber(props.architectureStart.architecture)} | ${formatNumber(props.architecture.architecture)} | ${architectureChange} |`,
  );

  for (const [key, startValue] of Object.entries(
    props.architectureStart.subcharacteristics,
  )) {
    const endValue = props.architecture.subcharacteristics[key];
    let change = "n.v.t.";
    if (startValue !== null && typeof endValue === "number") {
      change = formatNumber(endValue - startValue);
    }
    architectureRows.push(
      `| ${architectureLabel(key)} | ${formatNumber(startValue)} | ${formatNumber(endValue)} | ${change} |`,
    );
  }

  for (const [key, startValue] of Object.entries(
    props.architectureStart.systemProperties,
  )) {
    const endValue = props.architecture.systemProperties[key];
    let change = "n.v.t.";
    if (startValue !== null && typeof endValue === "number") {
      change = formatNumber(endValue - startValue);
    }
    architectureRows.push(
      `| ${architectureLabel(key)} | ${formatNumber(startValue)} | ${formatNumber(endValue)} | ${change} |`,
    );
  }
  const securityTable: ObservationConcept = {
    text: securityRows.join("\n"),
    type: "table",
    period: evidencePeriod,
  };

  const architectureTable: ObservationConcept = {
    text: architectureRows.join("\n"),
    type: "table",
    period: evidencePeriod,
  };
  const securityConcepts: ObservationConcept[] = SecurityConcepts({
    data: props.security,
    endDate: props.endDate,
  }).concepts;

  const architectureConcepts: ObservationConcept[] = ArchitectureConcepts({
    data: props.architecture,
    endDate: props.endDate,
  }).concepts;

  // add to return
  // (architectureTable is built but not added, same as the old version)
   const concepts: ObservationConcept[] = [];
   concepts.push(...deltaConcepts);
   concepts.push(securityTable);
   concepts.push(...securityConcepts);
   concepts.push(architectureTable);
   concepts.push(...architectureConcepts);
  return {
    concepts: concepts,
    warnings: [],
  };
};
