import Config from "./config";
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

  // getting urls to fetch

  const generalUrl = urlBuilder({
    type: "general",
    config,
    now,
  });
  const deltaUrl = urlBuilder({
    type: "delta-quality",
    config,
    now,
  });
  const securityUrl = urlBuilder({
    type: "security",
    config,
    now,
  });
  const architectureUrl = urlBuilder({
    type: "architecture",
    config,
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

  const concepts: ObservationConcept[] = [];

  
  for (const result of fetchResults) {
    concepts.push({
      text: JSON.stringify(result.body),
    });
  }

  const adapterResult: AdapterResult = {
    ok: true,
    concepts,
    warnings: [],
  };

  return adapterResult;
};
export default run;
