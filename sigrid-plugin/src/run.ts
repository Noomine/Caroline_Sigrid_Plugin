import type { AdapterResult, PluginRunContext } from "./types/contract";
import urlBuilder from "./urlBuilder";


const run = async (context:PluginRunContext): Promise<AdapterResult> => {

    const { config, now, fetchJson } = context;
    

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