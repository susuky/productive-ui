import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,relative,sep} from 'node:path';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const ROOT='/home/nvidia/ping/productive-ui';
const [label,docsArg,outArg]=process.argv.slice(2),docs=resolve(docsArg),out=resolve(outArg);
assert(['before','after'].includes(label));
await mkdir(out,{recursive:true});
const report={label,sourceCommit:'61b2ad1c56d48149cdd37a9af856f471b6dc2aa5',startedAt:new Date().toISOString(),cases:[],complete:false};
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;const file=resolve(docs,'.'+p+(p.endsWith('/')?'index.html':''));assert(!relative(docs,file).startsWith('..'+sep));const b=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const profile=resolve(out,'chrome-profile');
const chrome=spawn('/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port=25920','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','pipe','pipe']});
let chromeLog='';chrome.stderr.on('data',b=>chromeLog+=b);chrome.stdout.on('data',b=>chromeLog+=b);
const chromeExit=new Promise(r=>chrome.once('exit',(code,signal)=>r({code,signal})));
let browser;
try{
  let connection;
  for(let i=0;i<80;i++){try{connection=await(await fetch('http://127.0.0.1:25920/json/version')).json();break;}catch{await new Promise(r=>setTimeout(r,100));}}
  assert(connection,'Chrome CDP did not start');browser=await chromium.connectOverCDP(connection.webSocketDebuggerUrl);report.browser=browser.version();
  for(const [width,embedded,text200] of [[390,false,false],[320,false,false],[320,false,true],[390,true,false],[320,true,false],[320,true,true]]){
    const id=width+'-'+(embedded?'embedded':'standalone')+(text200?'-text200':'');
    const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,acceptDownloads:true});
    const page=await context.newPage();page.setDefaultTimeout(10000);
    try{
      await page.goto(base+'/demo/?scene=editor&mode=after'+(embedded?'&embed=1':''),{waitUntil:'load'});await page.locator('.app-shell').waitFor();await page.evaluate(()=>document.fonts.ready);
      assert.equal(await page.locator('[data-note]').count(),0);
      let textReceipt=null;
      if(text200){
        const sizes=await page.evaluate(()=>{let id=0;return [...document.querySelectorAll('body,body *')].map(el=>{el.dataset.enlarge292=String(++id);return {id:el.dataset.enlarge292,font:parseFloat(getComputedStyle(el).fontSize)};});});
        await page.addStyleTag({content:sizes.map(x=>'[data-enlarge292="'+x.id+'"]{font-size:'+(x.font*2)+'px!important}').join('\n')});
        textReceipt=await page.locator('#empty-new-note').evaluate(el=>({font:getComputedStyle(el).fontSize,cssWidth:innerWidth,dpr:devicePixelRatio}));
      }
      const geometry=await page.evaluate(()=>{const el=document.querySelector('.demo-options>summary'),r=el.getBoundingClientRect(),n=document.querySelector('#empty-new-note').getBoundingClientRect();const nav=document.querySelector('.demo-bar'),nr=nav.getBoundingClientRect(),button=document.querySelector('#empty-new-note');const text=[...button.childNodes].find(n=>n.nodeType===3&&n.textContent.includes('document'));const range=document.createRange();range.setStart(text,text.textContent.indexOf('document'));range.setEnd(text,text.textContent.indexOf('document')+8);return {navigation:{visible:!!nav.getClientRects().length,y:nr.y,bottom:nr.bottom},documentWord:[...range.getClientRects()].map(r=>({x:r.x,right:r.right,y:r.y,width:r.width})),transfer:{x:r.x,y:r.y,width:r.width,height:r.height},newDocument:{x:n.x,y:n.y,width:n.width,height:n.height},parent:el.parentElement.parentElement.className,visible:!!el.getClientRects().length,viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,dpr:devicePixelRatio};});
      await page.screenshot({path:resolve(out,id+'.png'),fullPage:true});
      await writeFile(resolve(out,id+'.txt'),await page.locator('body').innerText());
      const entry={id,width,embedded,text200,textReceipt,geometry};report.cases.push(entry);
      if(label==='after'){
        assert(geometry.visible&&geometry.transfer.width>=44&&geometry.transfer.height>=44,id+' transfer hidden or undersized');
        assert(geometry.transfer.x>=0&&geometry.transfer.x+geometry.transfer.width<=width+1,id+' transfer outside viewport');
        assert(geometry.scrollWidth<=width+1,id+' horizontal overflow');
        assert(geometry.navigation.visible&&geometry.transfer.y<geometry.navigation.bottom&&geometry.transfer.y+geometry.transfer.height>geometry.navigation.y,id+' Transfer must share the existing navigation row');assert(geometry.documentWord.length===1&&geometry.documentWord[0].right<=width+1,id+' document must remain a whole visible word');
        await page.locator('.demo-options>summary').click();const chooser=page.waitForEvent('filechooser');await page.locator('#import-workspace').click();await(await chooser).setFiles(resolve(ROOT,'scripts/fixtures/stillwork-workspace.json'));await page.locator('#confirm-notes-import').click();await page.locator('#notes-import-dialog').waitFor({state:'hidden'});
        const fixture=JSON.parse(await readFile(resolve(ROOT,'scripts/fixtures/stillwork-workspace.json'),'utf8'));
        if(!(await page.locator('.demo-options>summary').isVisible())&&await page.locator('#back-notes').isVisible())await page.locator('#back-notes').click();
        await page.locator('.demo-options>summary').click();const download=page.waitForEvent('download');await page.locator('#export-workspace').click();const file=await download;assert.equal(await file.failure(),null);const downloadPath=resolve(out,id+'-restored.json');await file.saveAs(downloadPath);const restored=JSON.parse(await readFile(downloadPath,'utf8'));
        for(const [key,value] of Object.entries(fixture.workspace))assert.deepEqual(restored.workspace[key],value,id+' workspace.'+key);
        entry.nativeImportExport={download:file.suggestedFilename(),bytes:(await readFile(downloadPath)).length,fullSuppliedFieldsEqual:true,keys:Object.keys(fixture.workspace)};
      }
      await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');
    }finally{await context.close();}
  }
  report.complete=true;
}catch(error){report.failure=error.stack;process.exitCode=1;}
finally{
  if(browser){try{await(await browser.newBrowserCDPSession()).send('Browser.close');}catch{}}
  let exit=await Promise.race([chromeExit,new Promise(r=>setTimeout(()=>r(null),5000))]);if(!exit){chrome.kill('SIGTERM');exit=await chromeExit;}report.chromeExit=exit;
  await new Promise(r=>server.close(r));report.serverClosed=true;report.finishedAt=new Date().toISOString();
  await writeFile(resolve(out,'chrome.log'),chromeLog);await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({complete:report.complete,cases:report.cases.length,failure:report.failure||null,chromeExit:exit}));
}
