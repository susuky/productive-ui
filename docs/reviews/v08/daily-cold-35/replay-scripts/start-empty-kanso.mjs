import {pathToFileURL} from 'node:url';
const {startKanso}=await import(pathToFileURL('/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-34/source/server/index.mjs'));
delete process.env.KANSO_ACCESS_TOKEN;
process.env.KANSO_DIST_DIR='/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-34/dist-integrated-actual';
const app=await startKanso({dataDir:'/home/nvidia/ping/productive-ui/.artifacts/daily-cold-35/kanso-import-data',host:'127.0.0.1',port:19852,previewPort:19853,seed:false});
console.log('EMPTY_KANSO http://127.0.0.1:'+app.port);
for(const s of ['SIGTERM','SIGINT'])process.on(s,async()=>{await app.close();process.exit(0)});
