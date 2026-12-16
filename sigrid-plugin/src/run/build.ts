import { EverythingConcepts } from "../concept-builders/allConcepts";
import { ArchitectureConcepts } from "../concept-builders/architecture";
import { DeltaConcepts } from "../concept-builders/deltaConcepts";
import { MaintainabilityConcepts } from "../concept-builders/maintainability";
import { SecurityConcepts } from "../concept-builders/security";
import type { Config } from "../config";
import type { Normalised } from "../normalise/shared";
import type { AdapterResult, ObservationConcept } from "../types/contract";

type BuildProps = {
  dataType: Config["dataType"];
  normalised: Normalised;
  warnings: string[];
  startDate: string;
  endDate: string;
};

export const build = ({
  dataType,
  normalised,
  warnings,
  startDate,
  endDate,
}: BuildProps): AdapterResult => {
  if (dataType === "all") {
    const { delta, security, securityStart, architecture, architectureStart } =
      normalised;
    if (
      !delta ||
      !security ||
      !securityStart ||
      !architecture ||
      !architectureStart
    ) {
      warnings.push("incomplete-data");
      return { ok: true, concepts: [], warnings };
    }
    const all = EverythingConcepts({
      delta,
      security,
      securityStart,
      architecture,
      architectureStart,
      startDate,
      endDate,
    });
    return { ok: true, concepts: all.concepts, warnings };
  }

  const concepts: ObservationConcept[] = [];

  if (normalised.delta) {
    concepts.push(
      ...DeltaConcepts({
        data: normalised.delta,
        startDate,
        endDate,
        type: "",
      }).concepts,
    );
  }

  if (normalised.security) {
    concepts.push(
      ...SecurityConcepts({ data: normalised.security, endDate }).concepts,
    );
  }

  if (normalised.architecture) {
    concepts.push(
      ...ArchitectureConcepts({ data: normalised.architecture, endDate })
        .concepts,
    );
  }
  if (normalised.maintainability) {
    concepts.push(
      ...MaintainabilityConcepts({
        data: normalised.maintainability,
        startDate,
        endDate,
      }).concepts,
    );
  }

  return { ok: true, concepts, warnings };
};
