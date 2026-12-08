g.cp = await import('node:child_process');
g.browserEvents = (row) => g.fs.appendFileSync(g.ev+'/chrome-cdp-events.jsonl', JSON.stringify({time:new Date().toISOString(),...row})+'\n');
g.openCdp = async (label, profile, port) => {
  const fd = g.fs.openSync(g.ev+'/chrome-'+label+'.log','a');
  g.chrome = g.cp.spawn('/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port='+port,'--user-data-dir='+g.own+'/'+profile,'--window-size=1440,1000','about:blank'],{stdio:['ignore',fd,fd]});
  g.chrome.on('exit',(code,signal)=>g.browserEvents({event:'chrome-exit',label,pid:g.chrome.pid,code,signal}));
  g.browserEvents({event:'chrome-start',label,pid:g.chrome.pid,profile,port});
  for(let i=0;i<80;i++){try{let r=await fetch('http://127.0.0.1:'+port+'/json/version');if(r.ok)break;}catch{} await new Promise(r=>setTimeout(r,100));}
  g.browser = await g.pw.chromium.connectOverCDP('http://127.0.0.1:'+port);
  g.browser.on('disconnected',()=>g.browserEvents({event:'playwright-disconnected',label}));
  g.ctx = g.browser.contexts()[0];
  g.ctx.setDefaultTimeout(12000);
  g.bcdp = await g.browser.newBrowserCDPSession();
  g.bcdp.on('Browser.downloadWillBegin',e=>g.browserEvents({event:'download-begin',label,...e}));
  g.bcdp.on('Browser.downloadProgress',e=>g.browserEvents({event:'download-progress',label,...e}));
  console.log('CDP_READY',label,g.chrome.pid,g.ctx.pages().length);
};
g.downloadIndex = 0;
g.nativeDownload = async (trigger,name) => {
  const dir=g.ev+'/downloads/cdp-'+(++g.downloadIndex);g.fs.mkdirSync(dir,{recursive:true});
  await g.bcdp.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir,eventsEnabled:true});
  let started,finished;
  const begin = e => {if(!started)started=e;};
  const progress = e => {if(started && e.guid===started.guid && ['completed','canceled'].includes(e.state))finished=e;};
  g.bcdp.on('Browser.downloadWillBegin',begin);g.bcdp.on('Browser.downloadProgress',progress);
  try{
    await trigger();
    for(let i=0;i<300&&!finished;i++)await new Promise(r=>setTimeout(r,100));
    if(!finished)throw Error('Native download did not complete; inspect download event log');
    if(finished.state!=='completed')throw Error('Native download canceled');
    const from=finished.filePath || dir+'/'+started.suggestedFilename;
    const to=g.ev+'/downloads/'+name;
    g.fs.copyFileSync(from,to);
    console.log('NATIVE_DOWNLOAD',JSON.stringify({name,suggested:started.suggestedFilename,bytes:g.fs.statSync(to).size,guid:started.guid,state:finished.state}));
    return to;
  }finally{g.bcdp.off('Browser.downloadWillBegin',begin);g.bcdp.off('Browser.downloadProgress',progress);}
};
