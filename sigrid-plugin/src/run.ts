import Config from "./config";
import type { AdapterResult, PluginRunContext } from "./types/contract";
import urlBuilder from "./urlBuilder";


const run = async (context:PluginRunContext): Promise<AdapterResult> => {

    const { config: rawConfig, now, fetchJson } = context;
    
    const config = Config.parse(rawConfig);

    const url = urlBuilder({
      now,
      host: "",
      accountName: "",
      system: "",
      type: "general"
    })

    return 
  } 
  export default run