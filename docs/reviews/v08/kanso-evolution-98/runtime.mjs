import { mkdir } from 'node:fs/promises';
const [dist,dataDir,port,previewPort]=process.argv.slice(2);
process.env.KANSO_DIST_DIR=dist;
const {startKanso}=await import('/home/nvidia/ping/kanso/server/index.mjs');
await mkdir(dataDir,{recursive:true});
await startKanso({host:'127.0.0.1',port:Number(port),previewPort:Number(previewPort),dataDir,seed:false});
console.log(JSON.stringify({event:'runtime-ready',port:Number(port),previewPort:Number(previewPort)}));
