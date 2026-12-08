import fs from 'node:fs/promises';import path from 'node:path';import http from 'node:http';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const R='/home/nvidia/ping/productive-ui',D=R+'/docs/reviews/v08/ordinary-refinement-277',E=R+'/evidence/v08/ordinary-refinement-277/native-final';
const {chromium}=createRequire(R+'/package.json')('playwright');
const configs=[
{name:'morrow',route:'studies/morrow-press/',input:R+'/evidence/v08/ordinary-refinement-265/inputs/morrow-workspace.json',note:'#notes',save:'#save'},
{name:'manri',route:'studies/plain-brief-photography/#studio',input:R+'/evidence/v08/ordinary-polish-267/inputs/manri-tracking.json',note:'#followup-notes',save:'#save-followup'},
{name:'frame',route:'studies/frame-studio/',input:R+'/evidence/v08/ordinary-polish-267/inputs/frame-all.json',note:'#notes',save:'#save-job'},
{name:'bookshop',route:'studies/plain-brief-bookshop/refinement-18/',input:R+'/evidence/v08/ordinary-polish-267/inputs/bookshop-all.json'}
];
let browser,server,session;const results=[],errors=[],downloads=new Map();let downloadWaiter=null;
async function nativeDownload(action){const result=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Native download timeout')),30000);downloadWaiter={resolve:value=>{clearTimeout(timer);resolve(value)},reject};});await action();return result;}
async function enlarge(page){
 const samples=await page.evaluate(()=>{const rows=[...document.querySelectorAll('body,body *')].map(el=>{const c=getComputedStyle(el);return {el,font:parseFloat(c.fontSize),line:c.lineHeight,oldFont:el.style.getPropertyValue('font-size'),oldFontPriority:el.style.getPropertyPriority('font-size'),oldLine:el.style.getPropertyValue('line-height'),oldLinePriority:el.style.getPropertyPriority('line-height')};});window.__textRows277=rows;for(const r of rows){if(Number.isFinite(r.font))r.el.style.setProperty('font-size',r.font*2+'px','important');if(r.line.endsWith('px'))r.el.style.setProperty('line-height',parseFloat(r.line)*2+'px','important');}return rows.filter(r=>r.el.id&&['job-title','quantity','followup-notes','title','notes','navDesk'].includes(r.el.id)).map(r=>({id:r.el.id,before:r.font,after:parseFloat(getComputedStyle(r.el).fontSize)}));});
 await page.waitForTimeout(550);return samples;
}
async function resetText(page){await page.evaluate(()=>{for(const r of window.__textRows277||[]){for(const [prop,value,priority] of [['font-size',r.oldFont,r.oldFontPriority],['line-height',r.oldLine,r.oldLinePriority]]){if(value)r.el.style.setProperty(prop,value,priority);else r.el.style.removeProperty(prop);}}delete window.__textRows277;});}
async function bootstrap(page,c,phase){
 await page.goto('http://127.0.0.1:25496/'+phase+'/'+c.route,{waitUntil:'networkidle'});
 if(c.name==='morrow'){await page.locator('#import-file').setInputFiles(c.input);await page.locator('#confirm-import').click();await page.waitForFunction(()=>!document.querySelector('#import-dialog').open);await page.locator('[data-job="MP-1043"]').click();}
 if(c.name==='manri'){await page.locator('#studio-import-file').setInputFiles(c.input);await page.locator('#studio-confirm-import').click();await page.waitForFunction(()=>!document.querySelector('#studio-import-dialog').open);const input=JSON.parse(await fs.readFile(c.input,'utf8'));await page.locator('[data-studio-entry="'+input.inquiries[0].id+'"]').click();}
 if(c.name==='frame'){await page.locator('#data-open').click();await page.locator('#import-file').setInputFiles(c.input);await page.getByRole('button',{name:'匯入並合併',exact:true}).click();await page.waitForFunction(()=>!document.querySelector('#confirm-dialog').open);const input=JSON.parse(await fs.readFile(c.input,'utf8'));const record=input.records.find(r=>r.code==='F-0107');await page.keyboard.press('Escape');await page.locator('[data-id="'+record.id+'"]').click();}
 if(c.name==='bookshop'){if(phase==='before')await page.locator('#navBooks').click();await page.getByRole('button',{name:'資料與移轉',exact:true}).click();await page.locator('#backupFile').setInputFiles(c.input);await page.getByRole('button',{name:'匯入並取代',exact:true}).click();await page.getByText('資料已匯入。書目、預留與草稿都已接續。',{exact:true}).waitFor();await page.getByRole('button',{name:'完成',exact:true}).click();await page.locator('#navDesk').click();}
 await page.evaluate(()=>document.fonts.ready);
}
async function workspace(page,c){return page.evaluate(async name=>{
 if(name==='morrow')return JSON.parse(localStorage.getItem('morrow-press-v1'));
 if(name==='manri')return JSON.parse(localStorage.getItem('manri.studio.v1'));
 const dbName=name==='frame'?'frame-studio-201':'yebian-bookshop.v1';
 return new Promise((resolve,reject)=>{const open=indexedDB.open(dbName,1);open.onsuccess=async()=>{const db=open.result;const read=(store,key)=>new Promise((res,rej)=>{const req=key===undefined?db.transaction(store).objectStore(store).getAll():db.transaction(store).objectStore(store).get(key);req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error);});try{const data=name==='frame'?{records:await read('jobs'),drafts:await read('drafts'),settings:await read('settings')}:await read('workspace','current');db.close();resolve(data);}catch(e){reject(String(e));}};open.onerror=()=>reject(String(open.error));});
 },c.name);}
async function screenshot(page,c,phase,label,width,height){
 await page.setViewportSize({width,height});await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(150);
 if(c.name==='morrow'){await page.locator('#quantity').focus();await page.evaluate(()=>scrollTo(0,0));}
 const text=label.includes('200')?await enlarge(page):[];
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(150);
 const metrics=await page.evaluate(name=>{
  const rect=selector=>{const el=document.querySelector(selector);if(!el)return null;const r=el.getBoundingClientRect(),c=getComputedStyle(el);return {text:el.value??el.textContent,width:r.width,height:r.height,top:r.top,display:c.display,font:c.fontSize,clientHeight:el.clientHeight,scrollHeight:el.scrollHeight};};
  return {viewport:{width:innerWidth,height:innerHeight},overflow:document.documentElement.scrollWidth>innerWidth,title:rect(name==='morrow'?'#job-title':name==='manri'?'.studio-detail-heading h2':name==='frame'?'#title':'.desk-date'),note:rect(name==='manri'?'#followup-notes':name==='bookshop'?'.note-preview':'#notes'),save:rect(name==='morrow'?'#save':name==='manri'?'#save-followup':name==='frame'?'#save-job':'.row-actions'),filename:rect('#photo-label'),header:rect('.work-heading')};
 },c.name);
 await page.screenshot({path:E+'/'+phase+'-'+c.name+'-'+label+'.png',fullPage:false});
 results.push({phase,product:c.name,label,text,metrics});
 if(phase==='after'){assert.equal(metrics.overflow,false,c.name+' '+label+' overflow');if(c.name==='morrow')assert.ok(metrics.title.height>0,c.name+' identity');if(c.name==='manri')assert.ok(metrics.note.scrollHeight<=metrics.note.clientHeight+2,'complete notes without inner scroll');}
 if(text.length)await resetText(page);
}
try{
 await fs.mkdir(E,{recursive:true});
 server=http.createServer(async(req,res)=>{try{let url=new URL(req.url,'http://local'),parts=decodeURIComponent(url.pathname).split('/').filter(Boolean),phase=parts.shift();const base=D+(phase==='before'?'/source-before/docs':'/source/docs');let file=path.resolve(base,parts.join('/'));if(!file.startsWith(base+'/'))throw Error('path');if((await fs.stat(file)).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream'));res.end(await fs.readFile(file));}catch{res.statusCode=404;res.end('Not found');}});
 await new Promise(resolve=>server.listen(25496,'127.0.0.1',resolve));
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 session=await browser.newBrowserCDPSession();
 session.on('Browser.downloadWillBegin',event=>downloads.set(event.guid,event));
 session.on('Browser.downloadProgress',event=>{if(event.state==='completed'){const item=downloads.get(event.guid);downloadWaiter?.resolve({...item,...event});downloadWaiter=null;}if(event.state==='canceled')downloadWaiter?.reject(Error('Native download canceled'));});
 for(const c of configs){
  let beforeBusiness;
  for(const phase of ['before','after']){
   const dir=E+'/'+phase+'-'+c.name+'-downloads';await fs.mkdir(dir,{recursive:true});await session.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:dir,eventsEnabled:true});
   const context=await browser.newContext({viewport:{width:1440,height:900},locale:c.name==='morrow'?'en-US':'zh-TW'}),page=await context.newPage();
   page.on('pageerror',e=>errors.push({phase,product:c.name,error:e.message}));
   await bootstrap(page,c,phase);
   const imported=await workspace(page,c);assert.ok(imported);
   await fs.writeFile(E+'/'+phase+'-'+c.name+'-imported.json',JSON.stringify(imported,null,2)+'\n');
   if(phase==='before')beforeBusiness=imported;else assert.deepEqual(imported,beforeBusiness,c.name+' matched native import');
   if(c.note){const original=await page.locator(c.note).inputValue();await page.locator(c.note).fill(original+'\n後續確認：保留原始內容，完成後再聯絡。');
    if(c.name==='manri'){const trace=[];await page.locator(c.note).focus();for(let i=0;i<35;i++){await page.keyboard.press('Tab');const id=await page.evaluate(()=>document.activeElement.id);trace.push(id);if(id==='save-followup')break;}results.push({phase,product:c.name,keyboardNotesToSave:trace.length,trace});assert.equal(trace.at(-1),'save-followup');await page.keyboard.press('Enter');}
    else await page.locator(c.save).click();
    if(c.name==='frame')await page.waitForFunction(()=>document.querySelector('#save-job').textContent==='已儲存');
    await page.waitForTimeout(250);
   }
   if(c.name==='frame'){const file=await nativeDownload(()=>page.locator('#quote-download').click());results.push({phase,product:c.name,nativeQuote:file});}
   if(c.name==='bookshop'){const row=page.locator('tr[data-reservation]').first();const id=await row.getAttribute('data-reservation');if(phase==='before'){await row.locator('.customer-button').click();await page.getByRole('button',{name:'修改取書資料',exact:true}).click();}else await row.locator('[data-action="edit-record"]').click();const field=page.locator('#recordEditForm [name="notes"]'),original=await field.inputValue();await field.fill(original+'\n後續確認：保留原有取書安排。');await page.locator('#recordEditForm button[type="submit"]').click();await page.waitForFunction(()=>!document.querySelector('#recordEditForm'));await page.keyboard.press('Escape');results.push({phase,product:c.name,record:id,openEditActions:phase==='before'?2:1});}
   for(const [label,width,height] of [['1440',1440,900],['390',390,844],['320',320,740],['200-390',390,844],['200-320',320,740]])await screenshot(page,c,phase,label,width,height);
   const saved=await workspace(page,c);await fs.writeFile(E+'/'+phase+'-'+c.name+'-saved.json',JSON.stringify(saved,null,2)+'\n');
   await page.reload({waitUntil:'networkidle'});await fs.writeFile(E+'/'+phase+'-'+c.name+'-reloaded.json',JSON.stringify(await workspace(page,c),null,2)+'\n');
   await context.close();console.log(JSON.stringify({product:c.name,phase,completed:true}));
  }
 }
 assert.deepEqual(errors,[]);
 await fs.writeFile(E+'/results.json',JSON.stringify({complete:true,matchedPairs:20,results,errors},null,2)+'\n');
 console.log(JSON.stringify({complete:true,matchedPairs:20,errors}));
}catch(error){await fs.writeFile(E+'/failure.json',JSON.stringify({error:String(error),stack:error.stack,results,errors},null,2)+'\n');throw error;}
finally{if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
