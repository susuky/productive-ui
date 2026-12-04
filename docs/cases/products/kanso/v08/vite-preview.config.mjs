import {mergeConfig} from "vite";
import config from "../../vite.config.ts";
export default mergeConfig(config,{server:{host:"0.0.0.0",port:5198,strictPort:true,proxy:{"/api":{target:"http://127.0.0.1:4328",ws:true},"/mcp":"http://127.0.0.1:4328","/attachments":"http://127.0.0.1:4328","/sync":{target:"ws://127.0.0.1:4328",ws:true}}}});
