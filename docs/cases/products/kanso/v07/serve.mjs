process.env.DOTENV_CONFIG_PATH='/dev/null';
process.env.KANSO_ACCESS_TOKEN='';
const phase=process.argv[2],root=process.cwd();
process.env.KANSO_DIST_DIR=root+'/'+phase+'/dist';
const {startKanso}=await import(root+'/'+phase+'/server/index.mjs');
const app=await startKanso({dataDir:root+'/data-'+phase,host:'127.0.0.1',port:phase==='baseline'?39873:39874,previewPort:0,seed:true});
console.log('READY',app.port);
process.on('SIGTERM',async()=>{await app.close();process.exit(0);});
