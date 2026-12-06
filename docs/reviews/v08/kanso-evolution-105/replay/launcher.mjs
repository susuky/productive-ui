process.env.KANSO_DIST_DIR=process.argv[2];
const {startKanso}=await import('/home/nvidia/ping/kanso/server/index.mjs');
await startKanso({host:'127.0.0.1',port:23999,previewPort:24000,dataDir:process.argv[3],seed:false});
