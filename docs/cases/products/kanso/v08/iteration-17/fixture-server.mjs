import { startKanso } from '/home/nvidia/ping/kanso/server/index.mjs';
import { readFile } from 'node:fs/promises';
delete process.env.KANSO_ACCESS_TOKEN;
process.env.KANSO_DIST_DIR=process.argv[2];
const app=await startKanso({dataDir:process.argv[3],host:'127.0.0.1',port:Number(process.argv[4]),previewPort:Number(process.argv[5]),seed:false});
if(!app.ctx.db.prepare('select id from notes where id=?').get('v17-style-matrix')) {
 const content=JSON.parse(await readFile(process.argv[6],'utf8'));
 app.ctx.createNote({id:'v17-style-matrix',title:'Harbor 17 — sticky readability and authored styles',kind:'canvas',content});
}
console.log(JSON.stringify({port:app.port,previewPort:app.previewPort}));
for(const s of ['SIGTERM','SIGINT'])process.on(s,async()=>{await app.close();process.exit(0);});
