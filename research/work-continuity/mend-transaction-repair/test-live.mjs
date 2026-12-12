import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve,extname,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
const root=resolve('docs'),out=resolve(process.env.WORK_PRODUCTS_OUTPUT_DIR||'.artifacts/work-products','mend');await mkdir(out,{recursive:true});
const server=createServer(async(req,res)=>{try{let file=resolve(root,'.'+new URL(req.url,'http://x').pathname);if((await stat(file)).isDirectory())file+='/index.html';const b=await readFile(file);res.writeHead(200,{'Content-Type':{'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml'}[extname(file)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=(process.env.WORK_PRODUCTS_ORIGIN||'http://127.0.0.1:'+server.address().port).replace(/\/$/,'')+'/apps/mend/';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});const results=[];
try{
 for(const [width,height] of [[320,568]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<600}),p=await context.newPage();p.setDefaultTimeout(7000);
 const press=async(page,name)=>{
  const el=page.getByRole('button',{name,exact:true});await (width<600?el.tap():el.click());
  if(['Save','Save note','Open workspace'].includes(name))await page.getByRole('dialog').waitFor({state:'hidden'});
 };
 const files=async page=>{const menu=page.locator('header details');if(!await menu.evaluate(e=>e.open))await page.locator('summary[aria-label="Files"]').click();};
 const download=async(page,name,file)=>{await files(page);const [d]=await Promise.all([page.waitForEvent('download'),press(page,name)]);const dest=out+'/'+width+'-'+file;await d.saveAs(dest);return dest;};
 const r={width,height,errors:[],checks:[]};p.on('pageerror',e=>r.errors.push(e.message));
 await p.goto(url);const original=JSON.parse(await readFile(await download(p,'Save workspace (.json)','original.json'),'utf8'));
  const title='Chairs, stools & small fixes',hold='HOLD / 保留獨立便箋';r.draftChoices=[];
  const note=async p=>{if(!await p.getByRole('button',{name:'Edit notes for '+title,exact:true}).isVisible())await press(p,'Notes for '+title);await press(p,'Edit notes for '+title)};
  r.liveEditors=[];
  for(const mode of ['session-save','session-change','session-close','session-escape','note-save','different-note']){
   const c=await browser.newContext({viewport:{width,height},hasTouch:true}),a=await c.newPage(),b=await c.newPage(),z=await c.newPage();for(const page of [a,b,z]){page.setDefaultTimeout(7000);await page.goto(url)}
   const sessionNote=async(page,text)=>{await press(page,'Edit '+title);await page.locator('#session-details summary').tap();await page.getByLabel('Session notes',{exact:true}).fill(text);await press(page,'Save')};
   const saveNote=async(page,text)=>{await note(page);await page.getByLabel('Handover notes',{exact:true}).fill(text);await press(page,'Save note')};
   if(mode.startsWith('session')){
    await press(a,'Edit '+title);await a.getByLabel('Starts',{exact:true}).fill('12:38');await a.locator('#session-details summary').tap();await a.getByLabel('Session notes',{exact:true}).fill(hold);
    await saveNote(b,hold);await saveNote(b,'FINAL / 最新便箋');assert.equal(await a.getByLabel('Session notes',{exact:true}).inputValue(),'FINAL / 最新便箋');
    if(mode==='session-change')await a.getByLabel('Starts',{exact:true}).fill('12:39');
    if(mode==='session-close'||mode==='session-escape'){
     if(mode==='session-close')await press(a,'Close editor and keep draft');else await a.keyboard.press('Escape');
     const pending=JSON.parse(await readFile(await download(z,'Save workspace (.json)',mode+'-pending.json'),'utf8'));assert.deepEqual(pending.sessionDrafts,[['s4',{start:'12:38'}]]);assert.deepEqual(pending.noteDrafts,[]);await press(a,'Resume draft for '+title);
    }
    await press(a,'Save');
   }else{
    await note(a);await a.getByLabel('Handover notes',{exact:true}).fill(hold);
    if(mode==='note-save'){
     await sessionNote(b,hold);await sessionNote(b,'FINAL / 最新便箋');assert.equal(await a.getByLabel('Handover notes',{exact:true}).inputValue(),'FINAL / 最新便箋');await press(a,'Save note');
    }else{
     await sessionNote(b,'OTHER / 另一份');assert.equal(await a.getByLabel('Handover notes',{exact:true}).inputValue(),hold);await press(a,'Close notes');
     const pending=JSON.parse(await readFile(await download(z,'Save workspace (.json)',mode+'-pending.json'),'utf8'));assert.deepEqual(pending.noteDrafts,[['s4',hold]]);await note(a);await press(a,'Save note');
    }
   }
   const saved=[];for(const [i,page] of [a,b,z].entries())saved.push(JSON.parse(await readFile(await download(page,'Save workspace (.json)',mode+'-saved-'+i+'.json'),'utf8')));
   for(const [i,data] of saved.entries()){for(const key of ['format','version','sessions','history','sessionDrafts','noteDrafts'])assert.deepEqual(data[key],saved[0][key]);assert.deepEqual(data.view,{volunteer:'all',overlapsOnly:false,openNotes:mode.startsWith('session')?(i===1?['s4']:[]):(i===0?['s4']:[])});assert.equal(data.sessions.find(s=>s.id==='s4').notes,mode==='different-note'?hold:'FINAL / 最新便箋');assert.equal(data.sessions.find(s=>s.id==='s4').start,mode==='session-change'?'12:39':mode.startsWith('session')?'12:38':'12:30');assert.deepEqual(data.sessionDrafts,[]);assert.deepEqual(data.noteDrafts,[])}
   for(let i=original.history.length;i<saved[0].history.length;i++)await press(i%2?a:b,'Undo last change');
   const restored=JSON.parse(await readFile(await download(z,'Save workspace (.json)',mode+'-restored.json'),'utf8'));assert.deepEqual(restored.sessions,original.sessions);assert.deepEqual(restored.history,original.history);
   r.liveEditors.push({mode,passed:true});await c.close();
  }
  const c=await browser.newContext({viewport:{width,height},hasTouch:true}),a=await c.newPage(),b=await c.newPage();for(const page of [a,b]){page.setDefaultTimeout(7000);await page.goto(url)}
 results.push(r);console.log(width,'passed');await context.close();
 }
}finally{await writeFile(out+'/results.json',JSON.stringify(results,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
