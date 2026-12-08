import path from 'node:path';
import {pathToFileURL} from 'node:url';
const {startKanso}=await import(pathToFileURL(path.resolve(process.argv[2], 'server/index.mjs')).href);
const runtime=await startKanso({dataDir:process.env.DATA_DIR,port:Number(process.env.PORT),previewPort:Number(process.env.PREVIEW_PORT),host:'127.0.0.1',seed:false});
console.log('PRIVATE_KANSO_READY');
for(const signal of ['SIGTERM','SIGINT'])process.once(signal,async()=>{await runtime.close();console.log('PRIVATE_KANSO_CLOSED');process.exit(0)});
