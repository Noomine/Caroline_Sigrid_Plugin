import { EverythingConcepts } from "./concept-builders/all_concepts";
import { ArchitectureConcepts } from "./concept-builders/architecture";
import { DeltaConcepts } from "./concept-builders/delta_concepts";
import { SecurityConcepts } from "./concept-builders/security";
import Config from "./config";
import { normalise } from "./normailse";
import { build } from "./run/build";
import type { RequestType } from "./types";
import type {
  AdapterResult,
  ObservationConcept,
  PluginRunContext,
} from "./types/contract";
import urlBuilder from "./urlBuilder";

const run = async (context: PluginRunContext): Promise<AdapterResult> => {
  const { config: rawConfig, now, fetchJson } = context;

  const parsed = Config.safeParse(rawConfig);

  if (!parsed.success) return { ok: false, failure: "invalid-config" };

  const config = parsed.data;

  // period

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
  const startConfig = { ...periodConfig, endDate: startDate };

  // urls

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
  const securityStartUrl = urlBuilder({
    type: "security",
    config: startConfig,
    now,
  });
  const architectureStartUrl = urlBuilder({
    type: "architecture",
    config: startConfig,
    now,
  });

  // plan: which urls we need for this dataType

  let urlsToFetch: {
    url: string;
    type: RequestType;
    isStartSnapshot?: boolean;
  }[];

  switch (config.dataType) {
    case "all":
      urlsToFetch = [
        { url: deltaUrl, type: "delta-quality" },
        { url: securityUrl, type: "security" },
        { url: architectureUrl, type: "architecture" },
        { url: securityStartUrl, type: "security", isStartSnapshot: true },
        {
          url: architectureStartUrl,
          type: "architecture",
          isStartSnapshot: true,
        },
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

  // fetch (all requests at the same time)

  const results = await Promise.all(
    urlsToFetch.map(async (target) => ({
      type: target.type,
      isStartSnapshot: target.isStartSnapshot === true,
      result: await fetchJson({ url: target.url }),
    })),
  );

  const fetchResults: {
    body: unknown;
    type: RequestType;
    isStartSnapshot: boolean;
  }[] = [];

  for (const { type, isStartSnapshot, result } of results) {
    if (!result.ok) return { ok: false, failure: result.failure };
    fetchResults.push({ body: result.body, type, isStartSnapshot });
  }

  // normalise

  const { normalised, warnings } = normalise(fetchResults);

  // build

   return build({
     dataType: config.dataType,
     normalised,
     warnings,
     startDate,
     endDate,
   });

};

export default run;
