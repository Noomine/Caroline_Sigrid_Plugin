import type {
  PluginAdapter
} from "./types/contract";
import manifest from "./manifest";
import run from "./run";

const sigridAdapter: PluginAdapter = {
  manifest,
  run,
};

export default sigridAdapter;
