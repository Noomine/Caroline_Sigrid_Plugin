import type { Config } from "../config";
import urlBuilder from "../urlBuilder";

export const getUrls = (
  periodConfig: Config,
  startConfig: Config,
  now: Date,
) => {
  const generalUrl = urlBuilder({ type: "general", config: periodConfig, now });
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

  return {
    generalUrl,
    deltaUrl,
    securityUrl,
    architectureUrl,
    securityStartUrl,
    architectureStartUrl,
  };
};
