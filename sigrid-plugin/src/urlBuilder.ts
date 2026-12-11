type RequestType = "general" | "delta-quality" | "security" | "architecture";

type Props = {
  host: string;
  accountName: string;
  system: string;
  type: RequestType;
  now: Date;
  startDate?: string;
  endDate?: string;
  method?: string;
};

function urlBuilder(props: Props): string {
  const base = new URL("/rest/analysis-results/api/v1/", props.host);
  const accountSystem = `${encodeURIComponent(props.accountName)}/${encodeURIComponent(props.system)}`;
  const endDate = props.endDate ?? props.now.toISOString().slice(0, 10);

  let path;

  switch (props.type) {
    case "general": {
      path = `maintainability/${accountSystem}`;
      break;
    }

    case "delta-quality": {
      const query = new URLSearchParams({
        type: "NEW_AND_CHANGED_CODE",
        endDate,
      });

      if (props.startDate) {
        query.set("startDate", props.startDate);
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

      if (props.endDate) {
        query.set("endDate", props.endDate);
      }

      path = `architecture-quality/${accountSystem}${query.size ? "?" : ""}${query.toString()}`;
      break;
    }
  }

  return new URL(path, base).toString();
}

export default urlBuilder;
