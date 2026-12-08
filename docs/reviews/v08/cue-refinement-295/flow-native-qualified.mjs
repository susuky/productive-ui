import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui',D=path.join(root,'docs/reviews/v08/cue-refinement-295'),out=path.join(root,'evidence/v08/cue-refinement-295/flow-native-2'),work=path.join(root,'.artifacts/cue-refinement-295');
await mkdir(out,{recursive:true});
const fixture=path.join(root,'evidence/v08/novice-cold-286/skill-case/original-input.json'),original=JSON.parse(await readFile(fixture,'utf8'));
const report={startedAt:new Date().toISOString(),cases:[],exports:[],complete:false};
const log=(kind,data)=>fs.appendFileSync(path.join(out,'events.jsonl'),JSON.stringify({at:new Date().toISOString(),kind,...data})+'\n');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
let server,browser,chrome,chromeExit;
async function launch(label){
 const dir=path.join(D,label==='before'?'before-source':'source');
 server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost').pathname;const file=path.resolve(dir,'.'+u+(u.endsWith('/')?'index.html':''));assert(file.startsWith(dir+path.sep));const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(data);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(label==='before'?25960:25961,'127.0.0.1',r));
 const args=['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port=25969','--user-data-dir='+path.join(work,'flow2-'+label+'-profile'),'about:blank'];
 chrome=spawn('/usr/bin/google-chrome',args,{stdio:['ignore','pipe','pipe']});chrome.stderr.pipe(fs.createWriteStream(path.join(out,label+'-chrome.stderr.log')));chrome.stdout.pipe(fs.createWriteStream(path.join(out,label+'-chrome.stdout.log')));
 const child=chrome;chromeExit=new Promise(r=>child.once('exit',(code,signal)=>{log('chrome-exit',{label,pid:child.pid,code,signal});r({code,signal});}));log('chrome-start',{label,pid:child.pid,args});
 let endpoint;for(let i=0;i<100;i++){try{endpoint=await(await fetch('http://127.0.0.1:25969/json/version')).json();break;}catch{await new Promise(r=>setTimeout(r,100));}}assert(endpoint);
 browser=await chromium.connectOverCDP(endpoint.webSocketDebuggerUrl);return {page:await browser.contexts()[0].newPage(),url:'http://127.0.0.1:'+server.address().port+'/'};
}
async function close(label){
 if(browser){try{await(await browser.newBrowserCDPSession()).send('Browser.close');}catch{}browser=null;}
 if(chrome){let status=await Promise.race([chromeExit,new Promise(r=>setTimeout(()=>r(null),5000))]);if(!status){chrome.kill('SIGTERM');status=await chromeExit;}chrome=null;log('browser-cleanup',{label,...status});}
 if(server){await new Promise(r=>server.close(r));server=null;log('server-closed',{label});}
}
async function textDouble(page){
 const sizes=await page.evaluate(()=>[...document.querySelectorAll('body,body *')].map((el,i)=>{el.dataset.font295=String(i);return {id:i,font:parseFloat(getComputedStyle(el).fontSize)};}));
 await page.addStyleTag({content:sizes.map(x=>'[data-font295="'+x.id+'"]{font-size:'+(x.font*2)+'px!important}').join('\n')});
}
async function capture(page,label,width,text200,empty=false){
 await page.setViewportSize({width,height:844});await page.reload({waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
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
 const dir=path.join(out,label+'-native');await mkdir(dir);
 const c=await browser.newBrowserCDPSession();await c.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir,eventsEnabled:true});
 let resolve,reject;const done=new Promise((r,j)=>{resolve=r;reject=j});done.catch(()=>{});
 c.on('Browser.downloadWillBegin',e=>log('download-begin',{label,...e}));c.on('Browser.downloadProgress',e=>{log('download-progress',{label,...e});if(e.state==='completed')resolve(e);if(e.state==='canceled')reject(Error('Canceled'));});
 await page.locator('#data').click();await page.locator('#export').click();let timer;const event=await Promise.race([done,new Promise((_,j)=>timer=setTimeout(()=>j(Error('No native completion')),20000))]);clearTimeout(timer);
 const state=JSON.parse(await readFile(event.filePath,'utf8'));assert.deepEqual(state,original);
 report.exports.push({label,file:event.filePath,bytes:(await readFile(event.filePath)).length,allBusinessAndViewFieldsEqual:true,event});
 await page.locator('#data-close').click();await c.detach();
}
async function readState(page){return page.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk-work')))}
async function exportFlow(page,label){
 const expected=await readState(page),dir=path.join(out,label);await mkdir(dir);
 const c=await browser.newBrowserCDPSession();await c.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir,eventsEnabled:true});
 let resolve,reject;const done=new Promise((r,j)=>{resolve=r;reject=j});done.catch(()=>{});
 c.on('Browser.downloadWillBegin',e=>log('download-begin',{label,...e}));c.on('Browser.downloadProgress',e=>{log('download-progress',{label,...e});if(e.state==='completed')resolve(e);if(e.state==='canceled')reject(Error('Canceled'));});
 await page.locator('#data').click();await page.locator('#export').click();let timer;const event=await Promise.race([done,new Promise((_,j)=>timer=setTimeout(()=>j(Error('No native completion')),20000))]);clearTimeout(timer);
 const actual=JSON.parse(await readFile(event.filePath,'utf8'));assert.deepEqual(actual,expected);
 report.exports.push({label,event,bytes:(await readFile(event.filePath)).length,allBusinessAndViewFieldsEqual:true});await page.locator('#data-close').click();await c.detach();return actual;
}
async function shot(page,label){await page.screenshot({path:path.join(out,label+'.png')});await writeFile(path.join(out,label+'.txt'),await page.locator('body').innerText());}
async function fillFields(page,fields){for(const [key,value] of Object.entries(fields))await page.locator('#fields [name="'+key+'"]').fill(value)}
try{
 const {page,url}=await launch('after');page.setDefaultTimeout(15000);await page.setViewportSize({width:320,height:568});await page.goto(url,{waitUntil:'load'});
 await page.locator('#empty-create').click();
 const newShow={title:'河岸週末聯排：音樂、字幕與觀眾動線',date:'2026-12-19',doors:'18:30',start:'19:00',lead:'高予安',notes:'場勘保留兩條觀眾動線。字幕組先確認完整繁體中文逐字稿，再交由影音組核對第二段長行。前台與舞台於開門前逐項回報，輪椅席與保留席名單各自保留原始姓名。'};
 await fillFields(page,newShow);await page.locator('#close').click();await page.reload({waitUntil:'load'});assert(await page.locator('#empty-create').isVisible());assert.equal(await page.locator('#empty-create').innerText(),'繼續未完成場次');await page.locator('#empty-create').click();for(const [key,value] of Object.entries(newShow))assert.equal(await page.locator('#fields [name="'+key+'"]').inputValue(),value);await page.locator('#form button[type=submit]').click();
 assert.equal((await readState(page)).view.filter,'pending');await page.locator('#new-task').click();const newTask={title:'同步字幕終稿與前台特殊座位名單',time:'18:00',owner:'林映如',notes:'紙本名單與現場追加名單分開核對。兩位觀眾會由家人代領，請保留原預約姓名與電話末三碼。字幕需保留繁體中文、英文與台語羅馬字；請以第二段最長行確認螢幕顯示。'};await fillFields(page,newTask);await page.locator('#close').click();await page.reload({waitUntil:'load'});await page.locator('#new-task').click();for(const [key,value] of Object.entries(newTask))assert.equal(await page.locator('#fields [name="'+key+'"]').inputValue(),value);await page.locator('#form button[type=submit]').click();await shot(page,'01-empty-create-draft-resume');const created=await exportFlow(page,'created-work-native');assert.equal(created.shows.length,1);assert.equal(created.shows[0].tasks.length,1);assert.equal(created.shows[0].notes,newShow.notes);assert.equal(created.shows[0].tasks[0].notes,newTask.notes);
 await page.locator('#data').click();await page.locator('#import').setInputFiles(fixture);await page.locator('#confirm-import').click();assert.deepEqual(await readState(page),original);
 const selected=original.shows.find(s=>s.id===original.view.selected),pending=selected.tasks.filter(t=>!t.done).sort((a,b)=>a.time.localeCompare(b.time));assert(pending.length>1);const target=pending.find(t=>!original.drafts[selected.id+':'+t.id]);assert(target);const other=pending.find(t=>t.id!==target.id&&!original.drafts[selected.id+':'+t.id]);assert(other);
 assert.equal(await page.locator('[data-toggle]').first().getAttribute('data-toggle'),pending[0].id);await page.locator('#task-filter').selectOption('pending');assert.equal(await page.locator('[data-toggle]').count(),pending.length);await page.locator('[data-toggle="'+target.id+'"]').click();assert.equal(await page.locator('[data-toggle]').count(),pending.length-1);await page.waitForFunction(()=>document.activeElement?.hasAttribute('data-toggle'));
 const completed=await readState(page);assert.equal(completed.shows.find(s=>s.id===selected.id).tasks.find(t=>t.id===target.id).done,true);
 await page.locator('[data-edit-task="'+other.id+'"]').click();const updatedNotes=other.notes+'\n場勘追記：請將終稿另留一份現場離線備用，開門前由字幕組與前台共同核對。';await page.locator('#fields [name=notes]').fill(updatedNotes);await page.locator('#form button[type=submit]').click();await page.locator('#undo').click();const undone=await readState(page);assert.equal(undone.shows.find(s=>s.id===selected.id).tasks.find(t=>t.id===target.id).done,false);assert.equal(undone.shows.find(s=>s.id===selected.id).tasks.find(t=>t.id===other.id).notes,updatedNotes);assert.deepEqual(undone.drafts,original.drafts);await shot(page,'02-undo-preserves-later-edit');
 await page.locator('#task-filter').selectOption('critical');assert.equal(await page.locator('[data-toggle]').count(),pending.filter(t=>t.critical).length);await page.locator('#task-filter').selectOption('all');assert.equal(await page.locator('[data-toggle]').count(),selected.tasks.length);assert.equal(await page.locator('[data-toggle]:checked').count(),selected.tasks.filter(t=>t.done).length);
 await page.locator('.show-note summary').click();assert((await page.locator('.show-note-body').innerText()).includes(selected.notes));await shot(page,'03-complete-show-context');await page.locator('.show-note summary').click();await page.locator('#back').click();await page.waitForFunction(id=>document.activeElement?.dataset.show===id,selected.id);assert(await page.locator('#new-show').isVisible());assert.equal(await page.locator('#new-show').evaluate(e=>e.parentElement.className),'rail-head');await shot(page,'04-mobile-list-entry');await page.locator('[data-show="'+selected.id+'"]').click();
 await page.setViewportSize({width:320,height:568});await page.reload({waitUntil:'load'});await textDouble(page);await shot(page,'05-320x568-text200');const geometry=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,dpr:devicePixelRatio,scale:visualViewport.scale,editHeight:document.querySelector('#edit-show').getBoundingClientRect().height,editTop:document.querySelector('#edit-show').getBoundingClientRect().top,kickerBottom:document.querySelector('.show-kicker').getBoundingClientRect().bottom}));assert(geometry.scrollWidth<=geometry.width);assert(geometry.editHeight>=44);assert(geometry.editTop<geometry.kickerBottom);report.geometry=geometry;
 await page.reload({waitUntil:'load'});const final=await exportFlow(page,'full-work-native');assert.equal(final.shows.length,original.shows.length);assert.equal(final.shows.reduce((n,s)=>n+s.tasks.length,0),original.shows.reduce((n,s)=>n+s.tasks.length,0));assert.deepEqual(final.drafts,original.drafts);for(const s of original.shows){const actual=final.shows.find(x=>x.id===s.id);assert.deepEqual(actual.history.slice(0,s.history.length),s.history);for(const task of s.tasks){const current=actual.tasks.find(t=>t.id===task.id);assert.deepEqual(current,task.id===other.id?{...task,notes:updatedNotes}:task)}}
 report.cases=[{emptyCreationDraftAndReload:true,newTaskDraftAndReload:true,filterAndCompleteKeyboardFocus:true,undoPreservesLaterEdit:true,allOriginalPendingDraftsPreserved:true,allOriginalTaskFieldsPreservedExceptExplicitEdit:true,allOriginalHistoryPreserved:true,completeContextVisible:true,backRestoresShowFocus:true,newShowSharesExistingListHeading:true}];report.complete=true;
}catch(e){report.failure=e.stack;process.exitCode=1;}
finally{await close('flow-final');report.finishedAt=new Date().toISOString();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({complete:report.complete,exports:report.exports.length,failure:report.failure||null}));}
