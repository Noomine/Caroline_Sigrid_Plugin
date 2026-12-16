import Config from "../config";
import { normalise } from "../normalise";
import type { RequestType } from "../types";
import type { AdapterResult, PluginRunContext } from "../types/contract";
import { build } from "./build";
import { calculatePeriod } from "./calculatePeriod";
import { getUrls } from "./possibleUrls";

const run = async (context: PluginRunContext): Promise<AdapterResult> => {
  const { config: rawConfig, now, fetchJson } = context;

  const parsed = Config.safeParse(rawConfig);

  if (!parsed.success) return { ok: false, failure: "invalid-config" };

  if (!parsed.data.enabled) return { ok: false, failure: "invalid-config" };

  const config = parsed.data;

  // period

  const period = calculatePeriod(now, config);
  if (!period) return { ok: false, failure: "invalid-config" };

  const { startDate, endDate, periodConfig, startConfig } = period;
  // urls
  const urls = getUrls(period.periodConfig, startConfig, now); 
  
  let urlsToFetch: {
    url: string;
    type: RequestType;
    isStartSnapshot?: boolean;
  }[];

  switch (config.dataType) {
    case "all":
      urlsToFetch = [
        { url: urls.deltaUrl, type: "delta-quality" },
        { url: urls.securityUrl, type: "security" },
        { url: urls.architectureUrl, type: "architecture" },
        { url: urls.securityStartUrl, type: "security", isStartSnapshot: true },
        {
          url: urls.architectureStartUrl,
          type: "architecture",
          isStartSnapshot: true,
        },
      ];
      break;
    case "architecture":
      urlsToFetch = [{ url: urls.architectureUrl, type: "architecture" }];
      break;
    case "maintainability":
      urlsToFetch = [
        { url: urls.generalUrl, type: "general" },
        { url: urls.deltaUrl, type: "delta-quality" },
      ];
      break;
    case "security":
      urlsToFetch = [{ url: urls.securityUrl, type: "security" }];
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
