import type { Config } from "./config";
import type { RequestType } from "./types";

type Props = {
  type: RequestType;
  config: Config;
  now: Date;
  // method?: string;
};

function urlBuilder({ type, config, now }: Props): string {
  const base = new URL("/rest/analysis-results/api/v1/", config.host);
  const accountSystem = `${encodeURIComponent(config.customer)}/${encodeURIComponent(config.system)}`;
  const endDate = config.endDate ?? now.toISOString().slice(0, 10);

  let path;

  switch (type) {
    case "general": {
      path = `maintainability/${accountSystem}`;
      break;
    }

    case "delta-quality": {
      console.log(`end date ${endDate}, start date ${config.startDate}`);
      const query = new URLSearchParams({
        type: "NEW_AND_CHANGED_CODE",
        endDate,
      });

      if (config.startDate) {
        query.set("startDate", config.startDate);
      }

      path = `delta-quality/${accountSystem}?${query.toString()}`;
      break;
    }

    case "security": {
      const query = new URLSearchParams({
        feature: "SECURITY",
        endDate,
      });

      path = `model-ratings/${accountSystem}?${query.toString()}`;
      break;
    }

    case "architecture": {
      const query = new URLSearchParams();

      if (config.endDate) {
        query.set("endDate", config.endDate);
      }

      path = `architecture-quality/${accountSystem}${query.size ? "?" : ""}${query.toString()}`;
      break;
    }
  }

  return new URL(path, base).toString();
}

export default urlBuilder;
