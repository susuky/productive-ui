import { startKanso } from "/home/nvidia/ping/kanso/server/index.mjs";
const [dataDir, mainPort, previewPort] = process.argv.slice(2);
if (dataDir !== "/home/nvidia/ping/productive-ui/.artifacts/release-integration-202/kanso-native-current-qualified/runtime") throw new Error("Expected own 202 runtime directory");
if (Number(mainPort) !== 24464 || Number(previewPort) !== 24465) throw new Error("Expected assigned 202 ports");
const runtime = await startKanso({ dataDir, port:Number(mainPort), previewPort:Number(previewPort), host:"127.0.0.1", seed:false });
console.log(JSON.stringify({ready:true,pid:process.pid,dataDir,port:runtime.port}));
let closing = false;
const close = async () => { if (closing) return; closing=true; await runtime.close(); process.exit(0); };
process.on("SIGTERM",close);process.on("SIGINT",close);
