import {
  EvidencePeriod,
  FetchJsonResult,
  ObservationConcept,
} from "../../shared/contract";
import { ArchitectureConcepts } from "./architecture";
import { DeltaConcepts } from "./delta_concepts";
import { SecurityConcepts } from "./security";
import { OkResult, BuildResult } from "../../shared/types";

type EverythingProps = {
  data: OkResult[];
  startDate: string;
  endDate: string;
  type: string;
  category: string;
};

type ConceptMeta = Pick<EverythingProps, "type" | "category">;

type ArchitectureResult = {
  ratings: {
    architecture: number;
    subcharacteristics: Record<string, number>;
    systemProperties: Record<string, number>;
  };
};

export const EverythingConcepts = (props: EverythingProps): BuildResult => {
  // data
  const securityEnd: any = props.data[1].body;
  const securityStart: any = props.data[2].body;
  const architectureEnd = props.data[3].body as ArchitectureResult;
  const architectureStart = props.data[4].body as ArchitectureResult;
  //period
  const evidencePeriod: EvidencePeriod = {
    start: new Date(props.startDate).toISOString(),
    end: new Date(props.endDate).toISOString(),
  };

  // delta quality
  const deltaTableAndWritten: ObservationConcept[] = DeltaConcepts({
    data: props.data[0],
    startDate: props.startDate,
    endDate: props.endDate,
    type: props.type,
    category: props.category,
  }).concepts;
  // security
  const securityHeaders: string[] = ["Rating", "Adherence"];
  const securityEndData = [securityEnd.rating, securityEnd.adherenceScore];
  const securityStartData = [
    securityStart.rating,
    securityStart.adherenceScore,
  ];
  const securityTable: ObservationConcept = {
    text: `
        | Values | ${props.startDate} | ${props.endDate} | Delta | \n
        | --- | --- | --- | --- | \n`,
    period: evidencePeriod,
    type: props.type,
    category: props.category,
  };

  for (let i = 0; i < 2; i++) {
    securityTable.text += `| ${securityHeaders[i]} | ${securityStartData[i]} | ${securityEndData[i]} | ${(securityStartData[i] - securityEndData[i]).toFixed(2)} | \n`;
  }

  const securityConcepts: ObservationConcept[] = SecurityConcepts({
    data: props.data[1],
    type: props.type,
    category: props.category,
  }).concepts;

  //architecture

  const architectureTable: ObservationConcept = {
    text: `
        | Values | ${props.startDate} | ${props.endDate} | Delta | \n
        | --- | --- | --- | --- | \n
        `,
    period: evidencePeriod,
    type: props.type,
    category: props.category,
  };

  architectureTable.text += ` | Architecture | ${architectureStart.ratings.architecture} | ${architectureEnd.ratings.architecture} | ${(architectureStart.ratings.architecture - architectureEnd.ratings.architecture).toFixed(2)} | \n`;

  for (var entry in architectureStart.ratings.subcharacteristics) {
    architectureTable.text += `| ${entry} | ${architectureStart.ratings.subcharacteristics[entry]} | ${architectureEnd.ratings.subcharacteristics[entry]} | ${(architectureStart.ratings.subcharacteristics[entry] - architectureEnd.ratings.subcharacteristics[entry]).toFixed(2)} | \n`;
  }

  for (var entry in architectureStart.ratings.systemProperties) {
    architectureTable.text += `| ${entry} | ${architectureStart.ratings.systemProperties[entry]} | ${architectureEnd.ratings.systemProperties[entry]} | ${(architectureStart.ratings.systemProperties[entry] - architectureEnd.ratings.systemProperties[entry]).toFixed(2)} | \n`;
  }

  const architectureConcepts: ObservationConcept[] = ArchitectureConcepts({
    data: props.data[3],
    type: props.type,
    category: props.category,
  }).concepts;

  // add to return
  const concepts: ObservationConcept[] = [];
  concepts.push(deltaTableAndWritten[0]);
  concepts.push(deltaTableAndWritten[1]);
  concepts.push(securityTable);
  concepts.push(securityConcepts[0]);
  concepts.push(securityConcepts[1]);
  concepts.push(architectureConcepts[0]);
  concepts.push(architectureConcepts[1]);
  return {
    concepts: concepts,
    warnings: [],
  };
};
