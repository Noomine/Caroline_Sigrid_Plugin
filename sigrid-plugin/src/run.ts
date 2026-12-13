import { ArchitectureConcepts } from "./concept-builders/architecture";
import { DeltaConcepts } from "./concept-builders/delta_concepts";
import { SecurityConcepts } from "./concept-builders/security";
import Config from "./config";
import { normalise } from "./normailse";
import type { RequestType } from "./types";
import type {
  AdapterResult,
  ObservationConcept,
  PluginRunContext,
} from "./types/contract";
import urlBuilder from "./urlBuilder";

const run = async (context: PluginRunContext): Promise<AdapterResult> => {
  const { config: rawConfig, now, fetchJson } = context;

  const config = Config.parse(rawConfig);

  const today = now.toISOString().slice(0, 10);

  const endDate = config.endDate ?? today;

  let startDate = config.startDate;
  if (!startDate) {
    const thirtyDaysAgo = new Date(endDate);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    startDate = thirtyDaysAgo.toISOString().slice(0, 10);
  }

  if (startDate > endDate) return { ok: false, failure: "invalid-config" };

  const periodConfig = { ...config, startDate, endDate };

  // getting urls to fetch

  const generalUrl = urlBuilder({
    type: "general",
    config: periodConfig,
    now,
  });
  const deltaUrl = urlBuilder({
    type: "delta-quality",
    config: periodConfig,
    now,
  });
  const securityUrl = urlBuilder({
    type: "security",
    config: periodConfig,
    now,
  });
  const architectureUrl = urlBuilder({
    type: "architecture",
    config: periodConfig,
    now,
  });

  let urlsToFetch: { url: string; type: RequestType }[];

  switch (config.dataType) {
    case "all":
      urlsToFetch = [
        { url: generalUrl, type: "general" },
        { url: deltaUrl, type: "delta-quality" },
        { url: securityUrl, type: "security" },
        { url: architectureUrl, type: "architecture" },
      ];
      break;
    case "architecture":
      urlsToFetch = [{ url: architectureUrl, type: "architecture" }];
      break;
    case "maintainability":
      urlsToFetch = [
        { url: generalUrl, type: "general" },
        { url: deltaUrl, type: "delta-quality" },
      ];
      break;
    case "security":
      urlsToFetch = [{ url: securityUrl, type: "security" }];
      break;
  }

  // fetching the data

  const fetchResults: {
    body: any; // i am cool
    type: RequestType;
  }[] = [];

  const results = await Promise.all(
    urlsToFetch.map(async (target) => ({
      type: target.type,
      result: await fetchJson({ url: target.url }),
    })),
  );

  for (const { type, result } of results) {
    if (!result.ok) return { ok: false, failure: result.failure };
    fetchResults.push({ body: result.body, type });
  }
  // formatting the fetched results

  // normalise
  const { normalised, warnings } = normalise(fetchResults);

  // build
  const concepts: ObservationConcept[] = [];
  if (normalised.delta) {
    concepts.push(
      ...DeltaConcepts({
        data: normalised.delta,
        startDate,
        endDate,
        type: "",
        category: "",
      }).concepts,
    );
  }

  if (normalised.security) {
    concepts.push(...SecurityConcepts({ data: normalised.security }).concepts);
  }
  if (normalised.architecture) {
    concepts.push(
      ...ArchitectureConcepts({
        data: normalised.architecture,
        category: "",
      }).concepts,
    );
  }

  return { ok: true, concepts, warnings };
};
export default run;
