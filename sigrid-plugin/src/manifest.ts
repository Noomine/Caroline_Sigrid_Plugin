import z from "zod";
import type { PluginFeature, PluginManifest } from "./types/contract";

export const feature: PluginFeature = {
  key: "sigrid.maintainability",
  labelKey: "plugins.sigrid.maintainability",
};

const manifest: PluginManifest = {
  id: "",
  version: "",
  title: "",
  description: "",
  icon: "",
  yieldsScore: false,
  features: [feature],
  capabilities: ["run"],
  configSchema: z.object(),
  readableConfigKeys: [],
};

export default manifest;
