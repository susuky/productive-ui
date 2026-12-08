export async function run(){
const {S,E,fs,path,log,browser,open,closeBrowser,download,shot,snap}=globalThis;
const events=[];
const prior={at:new Date().toISOString(),condition:'online final export after 1440/390/320 screenshots',operation:'final-native-evidence-and-full-exports',failure:'download.saveAs: Target page, context or browser has been closed',pages:S.context.pages().map(p=>({url:p.url(),closed:p.isClosed()})),exitCode:null,signal:null,stderrCaptured:false,note:'Historical Chrome exit code/signal/stderr were not exposed by the existing launch helper; retained exactly as unavailable, not inferred.'};
fs.writeFileSync(E+'/browser-exit-failure-record.json',JSON.stringify(prior,null,2));
await closeBrowser();
for(const app of ['atlas','kanso']){
 await browser('fresh',false);
 const children=process._getActiveHandles().filter(h=>h?.constructor?.name==='ChildProcess'&&Array.isArray(h.spawnargs)&&h.spawnargs.some(s=>String(s).includes('profile-fresh')));
 for(const child of children){
  const info={app,pid:child.pid,spawnfile:child.spawnfile,args:child.spawnargs,exitCode:child.exitCode,signal:child.signalCode};events.push({kind:'chrome-process',...info});log('chrome-process',info);
  child.stderr?.on('data',b=>fs.appendFileSync(E+'/logs/final-'+app+'-chrome-stderr.log',b));
  child.once('exit',(code,signal)=>{const item={kind:'chrome-exit',app,pid:child.pid,code,signal,at:new Date().toISOString()};events.push(item);log('chrome-exit',item);fs.writeFileSync(E+'/final-browser-lifecycle.json',JSON.stringify(events,null,2));});
 }
 const ctx=S.context;ctx.on('close',()=>{events.push({kind:'context-close',app,at:new Date().toISOString()});});
 await open(app);const p=S.pages[app];p.on('download',d=>{const item={kind:'download-begun',app,url:d.url(),name:d.suggestedFilename(),at:new Date().toISOString()};events.push(item);log('download-begun',item);});
 if(app==='atlas'){
  await p.getByRole('link',{name:'Data and settings',exact:true}).click();
  S.atlasFreshBackup=await download(app,p.getByRole('button',{name:'Create backup',exact:true}),'atlas-fresh-completed-work.atlas');
  events.push({kind:'export-completed',app,receipt:S.atlasFreshBackup,status:await p.getByRole('status').allTextContents()});
 }else{
  await p.getByRole('button',{name:'設定',exact:true}).click();
  S.kansoFreshBackup=await download(app,p.getByRole('button',{name:'匯出工作空間',exact:true}),'kanso-fresh-completed-work.zip');
  events.push({kind:'export-completed',app,receipt:S.kansoFreshBackup});
 }
 await shot(app,app+'-49-final-export-single-app');
 fs.writeFileSync(E+'/final-browser-lifecycle.json',JSON.stringify(events,null,2));
 await closeBrowser();
}
fs.writeFileSync(E+'/final-browser-lifecycle.json',JSON.stringify(events,null,2));
return {events,backups:[S.atlasFreshBackup,S.kansoFreshBackup]};
}
