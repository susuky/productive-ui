import {mergeConfig} from "vite";
import config from "../../../vite.config.ts";
export default mergeConfig(config,{server:{watch:{usePolling:true,interval:700,ignored:["**/artifacts/**","**/data/**","**/.research/**","**/notion-export/**","**/tests/**"]},host:"0.0.0.0",port:5198,strictPort:true,proxy:{"/api":{target:"http://127.0.0.1:4330",ws:true},"/mcp":"http://127.0.0.1:4330","/attachments":"http://127.0.0.1:4330","/sync":{target:"ws://127.0.0.1:4330",ws:true}}}});
