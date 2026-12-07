import { startKanso } from "/home/nvidia/ping/kanso/server/index.mjs";
const [dataDir, mainPort, previewPort] = process.argv.slice(2);
if (!dataDir?.startsWith("/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-198/")) throw new Error("Expected own 198 data directory");
if (![24430,24432].includes(Number(mainPort)) || Number(previewPort) !== Number(mainPort)+1) throw new Error("Expected assigned 198 ports");
const runtime = await startKanso({ dataDir, port:Number(mainPort), previewPort:Number(previewPort), host:"127.0.0.1", seed:false });
console.log(JSON.stringify({ready:true,pid:process.pid,dataDir,port:runtime.port}));
let closing = false;
const close = async () => { if (closing) return; closing=true; await runtime.close(); process.exit(0); };
process.on("SIGTERM",close);process.on("SIGINT",close);
