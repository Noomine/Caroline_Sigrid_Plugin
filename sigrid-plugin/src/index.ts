import type { PluginAdapter, PluginManifest } from "./types/contract";

const sigridAdapter: PluginAdapter = {
    manifest: {},
    run: () => console.log("Hello world!"),
};

export default sigridAdapter;
