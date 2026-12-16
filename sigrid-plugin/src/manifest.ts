import z from "zod";
import type { PluginFeature, PluginManifest } from "./types/contract";
import Config from "./config";

export const feature: PluginFeature = {
  key: "sigrid.maintainability",
  labelKey: "plugins.sigrid.maintainability",
};

export const manifest: PluginManifest = {
  id: "sigrid",
  version: "0.1.0",
  title: "Sigrid",
  description:
    "Turns Sigrid maintainability ratings into observation concepts.",
  icon: "generic",
  yieldsScore: false,
  features: [feature],
  capabilities: ["run"],
  configSchema: Config,
  readableConfigKeys: ["enabled", "dataType", "startDate", "endDate"],
};
export default manifest;
