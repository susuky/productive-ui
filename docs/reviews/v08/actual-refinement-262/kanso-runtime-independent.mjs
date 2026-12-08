const {startKanso}=await import('/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-262/kanso-source/server/index.mjs');
const runtime=await startKanso({dataDir:process.env.DATA_DIR,port:Number(process.env.PORT),previewPort:Number(process.env.PREVIEW_PORT),host:'127.0.0.1',seed:false});
console.log('PRIVATE_KANSO_READY');
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,async()=>{await runtime.close();console.log('PRIVATE_KANSO_CLOSED');process.exit(0)});
