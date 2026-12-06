import { pathToFileURL } from 'node:url';
const source = process.env.KANSO_REVIEW_SOURCE;
delete process.env.KANSO_ACCESS_TOKEN;
process.env.KANSO_DIST_DIR = process.env.KANSO_V08_DIST;
const { startKanso } = await import(pathToFileURL(source + '/server/index.mjs'));
const app = await startKanso({dataDir:process.env.KANSO_V08_DATA,host:'127.0.0.1',port:Number(process.env.KANSO_V08_PORT),previewPort:Number(process.env.KANSO_V08_PREVIEW),seed:false});
console.log('KANSO_REFINEMENT_42 http://127.0.0.1:'+app.port);
for (const signal of ['SIGTERM','SIGINT']) process.on(signal,async()=>{await app.close();process.exit(0);});
