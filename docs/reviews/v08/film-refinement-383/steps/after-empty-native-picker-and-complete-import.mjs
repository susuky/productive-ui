
{
 const f=P+'/server.py';let s=fs.readFileSync(f,'utf8').replace('import argparse, base64, copy, json, mimetypes, os, threading','import argparse, base64, copy, json, mimetypes, os, signal, threading');
 s=s.replace("    ThreadingHTTPServer((a.bind,a.port),Handler).serve_forever()","    server=ThreadingHTTPServer((a.bind,a.port),Handler)\n    def stop(signum,frame): threading.Thread(target=server.shutdown,daemon=True).start()\n    signal.signal(signal.SIGTERM,stop);signal.signal(signal.SIGINT,stop)\n    try: server.serve_forever()\n    finally: server.server_close()");
 fs.writeFileSync(f,s);
}
g.launch=async(name,profile,executable=g.chrome)=>{
 const wrapper=D+'/'+name+'-chrome.sh',log=E+'/'+name+'-chrome.log',exit=E+'/'+name+'-chrome-exit.json';
 fs.writeFileSync(wrapper,'#!/bin/bash\n"'+executable+'" "$@" >"'+log+'" 2>&1\ncode=$?\nprintf \'{"code":%s}\\n\' "$code" >"'+exit+'"\nexit "$code"\n');fs.chmodSync(wrapper,0o700);
 const ctx=await chromium.launchPersistentContext(profile,{executablePath:wrapper,headless:false,viewport:{width:1440,height:1000},acceptDownloads:true,env:{...process.env,DISPLAY:':383'},args:['--no-sandbox','--disable-dev-shm-usage','--no-first-run']});g.sessions??=[];g.sessions.push({name,profile,executable,exit});return ctx;
};
g.server=g.spawn('after-server','python3',[P+'/server.py','--bind','127.0.0.1','--port','27261','--source',P+'/final-source','--data',A+'/runtime-after']);
g.url='http://127.0.0.1:27261';for(let n=0;n<40;n++){try{if((await fetch(g.url)).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
g.ctx=await g.launch('after-main',A+'/profile-after');g.page=g.ctx.pages()[0];await g.ctx.tracing.start({screenshots:true,snapshots:true,sources:true});g.errors=[];g.page.on('pageerror',e=>g.errors.push(String(e)));await g.page.goto(g.url);await g.page.waitForTimeout(650);await g.page.screenshot({path:E+'/after-empty-1440.jpg',quality:88,fullPage:true});fs.writeFileSync(E+'/after-empty-ui.txt',await g.page.locator('body').innerText());
g.exportNative=async(name)=>{
 if(!await g.page.getByRole('dialog',{name:'工作室資料',exact:true}).isVisible())await g.page.getByRole('button',{name:'工作室資料',exact:true}).click();
 await g.page.getByRole('button',{name:'匯出完整工作室',exact:true}).click();
 const result=cp.spawnSync('python3',[D+'/native-picker-save.py','--display',':383','--file',E+'/'+name+'.json','--evidence',E+'/native-save-'+name],{encoding:'utf8'});
 fs.writeFileSync(E+'/native-save-'+name+'-operation.log',result.stdout+result.stderr);if(result.status!==0)throw Error('Native picker '+name+' exit '+result.status+' '+result.stderr);
 await g.page.getByText(/已匯出/).waitFor({timeout:60000});const native=JSON.parse(fs.readFileSync(E+'/'+name+'.json','utf8'));await g.page.getByRole('button',{name:'關閉',exact:true}).click();return native;
};
const zero=await g.exportNative('after-empty-native');console.log('AFTER_EMPTY',JSON.stringify({orders:zero.state.orders.length,history:zero.state.history.length,drafts:Object.keys(zero.state.drafts).length,files:zero.files.length}));
await g.page.getByRole('button',{name:'工作室資料',exact:true}).click();await g.page.locator('#import-native').setInputFiles(A+'/inputs/complete-native-375.json');await g.page.waitForFunction(()=>document.querySelectorAll('[data-act=select]').length>=19,{timeout:60000});await g.page.waitForTimeout(1200);
await g.page.screenshot({path:E+'/after-full-1440.jpg',quality:88,fullPage:true});fs.writeFileSync(E+'/after-full-ui.txt',await g.page.locator('body').innerText());g.initialAfter=await g.exportNative('after-initial-complete-native');console.log('AFTER_INITIAL',JSON.stringify({orders:g.initialAfter.state.orders.length,history:g.initialAfter.state.history.length,drafts:Object.keys(g.initialAfter.state.drafts).length,files:g.initialAfter.files.length,errors:g.errors}));
