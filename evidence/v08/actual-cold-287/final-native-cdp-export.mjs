export async function run(){
const {S,E,fs,path,log,browser,open,closeBrowser,shot}=globalThis;
const events=[],results=[];await closeBrowser();
for(const app of ['atlas','kanso']){
 try{
  await browser('fresh',false);const stderr=E+'/logs/native-final-'+app+'-chrome-stderr.log';fs.writeFileSync(stderr,'');
  for(const child of process._getActiveHandles().filter(h=>h?.constructor?.name==='ChildProcess'&&Array.isArray(h.spawnargs)&&h.spawnargs.some(s=>String(s).includes('profile-fresh')))){
   events.push({kind:'chrome-process',app,pid:child.pid,args:child.spawnargs,stderr});
   child.stderr?.on('data',b=>fs.appendFileSync(stderr,b));
   child.once('exit',(code,signal)=>{const item={kind:'chrome-exit',app,pid:child.pid,code,signal,at:new Date().toISOString()};events.push(item);log('chrome-exit',item);fs.writeFileSync(E+'/native-final-browser-lifecycle.json',JSON.stringify(events,null,2));});
  }
  const dir=E+'/downloads/native-final-'+app;fs.mkdirSync(dir,{recursive:true});
  const c=await S.context.browser().newBrowserCDPSession();let begun=null;
  c.on('Browser.downloadWillBegin',e=>{begun=e;events.push({kind:'native-download-begun',app,...e,at:new Date().toISOString()});log('native-download-begun',{app,...e});});
  let resolveDone,rejectDone;const done=new Promise((r,j)=>{resolveDone=r;rejectDone=j;});
  done.catch(()=>{});const timer=setTimeout(()=>rejectDone(Error('Native download did not complete in 15 seconds')),15000);
  c.on('Browser.downloadProgress',e=>{events.push({kind:'native-download-progress',app,...e,at:new Date().toISOString()});if(e.state==='completed'){clearTimeout(timer);resolveDone(e);}if(e.state==='canceled'){clearTimeout(timer);rejectDone(Error('Native download canceled'));}});
  await c.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir,eventsEnabled:true});
  await open(app);const p=S.pages[app];
  if(app==='atlas'){await p.getByRole('link',{name:'Data and settings',exact:true}).click();await p.getByRole('button',{name:'Create backup',exact:true}).click();}
  else{await p.getByRole('button',{name:'設定',exact:true}).click();await p.getByRole('button',{name:'匯出工作空間',exact:true}).click();}
  const complete=await done;const file=path.join(dir,begun.suggestedFilename);const stable=E+'/downloads/'+app+'-fresh-completed-native.'+(app==='atlas'?'atlas':'zip');fs.copyFileSync(file,stable);
  const result={app,file,stable,suggestedFilename:begun.suggestedFilename,bytes:fs.statSync(file).size,complete,status:await p.getByRole('status').allTextContents()};results.push(result);log('native-export-completed',result);
  await shot(app,app+'-50-final-native-export-completed');
 }catch(e){results.push({app,error:e.stack});log('native-final-export-failure',{app,error:e.stack});}
 fs.writeFileSync(E+'/native-final-browser-lifecycle.json',JSON.stringify(events,null,2));
 await closeBrowser();
}
fs.writeFileSync(E+'/native-final-export-results.json',JSON.stringify(results,null,2));return {results,events};
}
