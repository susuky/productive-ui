import {pathToFileURL} from 'node:url';
delete process.env.KANSO_ACCESS_TOKEN;
process.env.KANSO_DIST_DIR=process.argv[3];
const {startKanso}=await import(pathToFileURL(process.argv[2]+'/server/index.mjs'));
const app=await startKanso({dataDir:process.argv[4],host:'127.0.0.1',port:Number(process.argv[5]),previewPort:Number(process.argv[6]),seed:false});
console.log(JSON.stringify({event:'ready',port:app.port,previewPort:app.previewPort}));
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,async()=>{await app.close();console.log(JSON.stringify({event:'closed',signal}));process.exit(0)});
