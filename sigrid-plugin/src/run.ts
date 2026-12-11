import Config from "./config";
import type {
  AdapterResult,
  ObservationConcept,
  PluginRunContext,
} from "./types/contract";
import urlBuilder from "./urlBuilder";

const run = async (context: PluginRunContext): Promise<AdapterResult> => {
  const { config: rawConfig, now, fetchJson } = context;

  const config = Config.parse(rawConfig);

  const url = urlBuilder({
    type: "architecture",
    config,
    now,
  });

  const fetchResult = await fetchJson({ url });

  if (!fetchResult.ok) {
    throw new Error("sad");
  }

  const observation: ObservationConcept = {
    text: JSON.stringify(fetchResult.body),
  };

  const adapterResult: AdapterResult = {
    ok: true,
    concepts: [observation],
    warnings: [],
  };

  return adapterResult;
};
export default run;
