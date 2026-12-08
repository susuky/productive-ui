import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui',D=path.join(root,'docs/reviews/v08/cue-refinement-303'),out=path.join(root,'evidence/v08/cue-refinement-303/visual-native-3'),work=path.join(root,'.artifacts/cue-refinement-303');
await mkdir(out,{recursive:true});
const fixture=path.join(root,'evidence/v08/novice-cold-286/skill-case/original-input.json'),original=JSON.parse(await readFile(fixture,'utf8'));
const report={startedAt:new Date().toISOString(),cases:[],exports:[],complete:false};
const log=(kind,data)=>fs.appendFileSync(path.join(out,'events.jsonl'),JSON.stringify({at:new Date().toISOString(),kind,...data})+'\n');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
let server,browser,chrome,chromeExit;
async function launch(label){
 const dir=path.join(D,label==='before'?'before-source':'source');
 server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost').pathname;const file=path.resolve(dir,'.'+u+(u.endsWith('/')?'index.html':''));assert(file.startsWith(dir+path.sep));const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(data);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(label==='before'?26080:26081,'127.0.0.1',r));
 const args=['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port=26089','--user-data-dir='+path.join(work,'visual303v3-'+label+'-profile'),'about:blank'];
 chrome=spawn('/usr/bin/google-chrome',args,{stdio:['ignore','pipe','pipe']});chrome.stderr.pipe(fs.createWriteStream(path.join(out,label+'-chrome.stderr.log')));chrome.stdout.pipe(fs.createWriteStream(path.join(out,label+'-chrome.stdout.log')));
 const child=chrome;chromeExit=new Promise(r=>child.once('exit',(code,signal)=>{log('chrome-exit',{label,pid:child.pid,code,signal});r({code,signal});}));log('chrome-start',{label,pid:child.pid,args});
 let endpoint;for(let i=0;i<100;i++){try{endpoint=await(await fetch('http://127.0.0.1:26089/json/version')).json();break;}catch{await new Promise(r=>setTimeout(r,100));}}assert(endpoint);
 browser=await chromium.connectOverCDP(endpoint.webSocketDebuggerUrl);return {page:await browser.contexts()[0].newPage(),url:'http://127.0.0.1:'+server.address().port+'/'};
}
async function close(label){
 if(browser){try{await(await browser.newBrowserCDPSession()).send('Browser.close');}catch{}browser=null;}
 if(chrome){let status=await Promise.race([chromeExit,new Promise(r=>setTimeout(()=>r(null),5000))]);if(!status){chrome.kill('SIGTERM');status=await chromeExit;}chrome=null;log('browser-cleanup',{label,...status});}
 if(server){await new Promise(r=>server.close(r));server=null;log('server-closed',{label});}
}
async function textDouble(page){
 const sizes=await page.evaluate(()=>[...document.querySelectorAll('body,body *')].map((el,i)=>{el.dataset.font295=String(i);return {id:i,font:parseFloat(getComputedStyle(el).fontSize)};}));
 await page.evaluate(()=>document.documentElement.style.fontSize=(parseFloat(getComputedStyle(document.documentElement).fontSize)*2)+'px');
 await page.addStyleTag({content:sizes.map(x=>'[data-font295="'+x.id+'"]{font-size:'+(x.font*2)+'px!important}').join('\n')});
}
async function capture(page,label,width,text200,empty=false){
 await page.setViewportSize({width,height:width===320?568:844});await page.reload({waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
 if(text200)await textDouble(page);await page.evaluate(()=>scrollTo(0,0));
 const id=label+'-'+(empty?'empty-':'')+width+(text200?'-text200':'');
 const geometry=await page.evaluate(()=>{
  const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
  return {width:innerWidth,clientWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,dpr:devicePixelRatio,scale:visualViewport.scale,firstTask:rect(document.querySelector('[data-toggle]')),firstPending:rect(document.querySelector('[data-toggle]:not(:checked)')),firstPendingTitle:document.querySelector('[data-toggle]:not(:checked)')?.closest('.cue').querySelector('h3').textContent||null,bodyFont:getComputedStyle(document.body).fontSize,header:rect(document.querySelector('.mast')),title:rect(document.querySelector('.show-top h2')),newTask:rect(document.querySelector('#new-task')),visibleText:document.body.innerText};
 });
 await page.screenshot({path:path.join(out,id+'.png')});await writeFile(path.join(out,id+'.txt'),geometry.visibleText);delete geometry.visibleText;
 if(label==='after'){assert(geometry.scrollWidth<=geometry.width+1,id+' horizontal overflow');if(empty)assert(await page.locator('#empty-create').isVisible(),id+' initial creation action is visible');}
 report.cases.push({id,label,width,text200,empty,geometry});await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
}
async function exportNative(page,label){
 const current=await page.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk-work')));
 const dir=path.join(out,label+'-native');await mkdir(dir);
 const c=await browser.newBrowserCDPSession();await c.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir,eventsEnabled:true});
 let resolve,reject;const done=new Promise((r,j)=>{resolve=r;reject=j});done.catch(()=>{});
 c.on('Browser.downloadWillBegin',e=>log('download-begin',{label,...e}));c.on('Browser.downloadProgress',e=>{log('download-progress',{label,...e});if(e.state==='completed')resolve(e);if(e.state==='canceled')reject(Error('Canceled'));});
 await page.locator('#data').click();await page.locator('#export').click();let timer;const event=await Promise.race([done,new Promise((_,j)=>timer=setTimeout(()=>j(Error('No native completion')),20000))]);clearTimeout(timer);
 const state=JSON.parse(await readFile(event.filePath,'utf8'));assert.deepEqual(state,current);assert.deepEqual(state.shows,original.shows);assert.deepEqual(state.view,original.view);assert.deepEqual(state.undo,original.undo);assert.equal(state.format,original.format);for(const [key,draft]of Object.entries(original.drafts))for(const [field,value]of Object.entries(draft))assert.deepEqual(state.drafts[key][field],value);if(label==='after')assert.deepEqual(state,original);
 report.exports.push({label,file:event.filePath,bytes:(await readFile(event.filePath)).length,allBusinessAndViewFieldsEqual:true,allNativeStateFieldsEqual:true,exactOriginalPayload:isDeepStrictEqual(state,original),addedDraftFields:Object.fromEntries(Object.entries(state.drafts).map(([key,value])=>[key,Object.keys(value).filter(k=>!(k in original.drafts[key]))])),event});
 await page.locator('#data-close').click();await c.detach();
}
async function captureEditor(page,label,width,enlarged){
 await page.setViewportSize({width,height:width===320?568:width===390?844:900});
 await page.reload({waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
 const activeShow=original.shows.find(s=>s.id===original.view.selected),draftTask=activeShow.tasks.find(t=>original.drafts[activeShow.id+':'+t.id]);assert(draftTask,'complete original pending draft');await page.locator('[data-edit-task="'+draftTask.id+'"]').click();
 if(enlarged)await textDouble(page);
 const id=label+'-editor-'+width+(enlarged?'-text200':'');
 const measure=()=>page.evaluate(()=>{
  const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
  const content=document.querySelector('.editor-body')||document.querySelector('#fields');
  const notes=document.querySelector('#fields textarea');
  const a=content.getBoundingClientRect(),b=notes.getBoundingClientRect(),line=parseFloat(getComputedStyle(notes).lineHeight);
  return {width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scale:visualViewport.scale,dialog:rect(document.querySelector('#editor')),header:rect(document.querySelector('#form>header')),footer:rect(document.querySelector('#form>footer')),content:rect(content),notes:rect(notes),visibleNotesLines:Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))/line,notesLineHeight:line,notesScrollHeight:notes.scrollHeight,notesClientHeight:notes.clientHeight,contentScrollHeight:content.scrollHeight,contentClientHeight:content.clientHeight,documentWidth:document.documentElement.scrollWidth,dialogWidth:document.querySelector('#editor').scrollWidth,fieldValues:[...document.querySelectorAll('#fields [name]')].map(e=>({name:e.name,value:e.value,checked:e.checked})),visibleText:document.querySelector('#editor').innerText};
 });
 const first=await measure();
 await page.screenshot({path:path.join(out,id+'-first.png')});
 await page.locator('#fields [name=notes]').scrollIntoViewIfNeeded();
 const notes=await measure();
 await page.screenshot({path:path.join(out,id+'-notes.png')});
 await writeFile(path.join(out,id+'.txt'),notes.visibleText);
 delete first.visibleText;delete notes.visibleText;
 report.cases.push({id,label,width,text200:enlarged,editor:true,first,notes});
 if(label==='after'){
  assert(notes.documentWidth<=width,id+' no page overflow');
  assert(notes.content.height>=Math.min(300,notes.height),id+' useful editor area');
  assert(notes.notesClientHeight>=notes.notesScrollHeight-1,id+' one notes scroll owner');
 }
 await page.locator('#close').click();
 await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
}

try{
 for(const label of ['before','after']){
  const {page,url}=await launch(label);page.setDefaultTimeout(15000);await page.setViewportSize({width:1440,height:844});await page.goto(url,{waitUntil:'load'});
  await capture(page,label,1440,false,true);await capture(page,label,320,true,true);
  await page.setViewportSize({width:1440,height:844});await page.reload({waitUntil:'load'});
  await page.locator('#data').click();await page.locator('#import').setInputFiles(fixture);await page.locator('#confirm-import').click();await page.locator('#data-dialog').waitFor({state:'hidden'});
  for(const [width,enlarged] of [[1440,false],[390,false],[320,false],[390,true],[320,true]])await capture(page,label,width,enlarged);
  for(const [width,enlarged] of [[1440,false],[390,false],[320,false],[390,true],[320,true]])await captureEditor(page,label,width,enlarged);
  await page.setViewportSize({width:1440,height:844});await page.reload({waitUntil:'load'});await exportNative(page,label);await close(label);
 }
 report.complete=true;
}catch(e){report.failure=e.stack;process.exitCode=1;}
finally{await close('final');report.finishedAt=new Date().toISOString();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({complete:report.complete,cases:report.cases.length,exports:report.exports.length,failure:report.failure||null}));}
