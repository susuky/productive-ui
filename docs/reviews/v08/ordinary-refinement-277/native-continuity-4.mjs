import fs from 'node:fs/promises';import path from 'node:path';import http from 'node:http';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const R='/home/nvidia/ping/productive-ui',D=R+'/docs/reviews/v08/ordinary-refinement-277',E=R+'/evidence/v08/ordinary-refinement-277/native-continuity-4';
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
import {spawn} from 'node:child_process';
const W=R+'/.artifacts/ordinary-refinement-277/native-continuity-3';
let chrome,chromeEnded,chromeLog,context;const records=[],pages=new Map(),archives=new Map(),expected=new Map();let phaseName='setup';
const sorted=items=>[...items].sort((a,b)=>String(a.id).localeCompare(String(b.id)));
function business(name,value){if(name==='frame')return {records:sorted(value.records),drafts:sorted(value.drafts),settings:Array.isArray(value.settings)?value.settings.find(x=>x.id==='main'):value.settings};return value;}
async function startServer(){server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://local'),rel=decodeURIComponent(url.pathname).replace(/^\/after\//,'');const base=D+'/source/docs';let file=path.resolve(base,rel);if(!file.startsWith(base+'/'))throw Error('path');if((await fs.stat(file)).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream'));res.end(await fs.readFile(file));}catch{res.statusCode=404;res.end('Not found');}});await new Promise(resolve=>server.listen(25496,'127.0.0.1',resolve));}
async function stopServer(){if(server){await new Promise(resolve=>server.close(resolve));server=null;}}
async function openChrome(profile,label,offline=false){
 await fs.mkdir(W+'/'+profile,{recursive:true});chromeLog=await fs.open(E+'/'+label+'-chrome.log','a');
 chrome=spawn('/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port=25497','--user-data-dir='+W+'/'+profile,'about:blank'],{stdio:['ignore',chromeLog.fd,chromeLog.fd]});
 chromeEnded=new Promise(resolve=>chrome.once('exit',(code,signal)=>resolve({code,signal})));
 let endpoint;for(let i=0;i<100;i++){try{endpoint=await(await fetch('http://127.0.0.1:25497/json/version')).json();break;}catch{await new Promise(resolve=>setTimeout(resolve,100));}}assert.ok(endpoint,'owned Chrome endpoint');
 browser=await chromium.connectOverCDP(endpoint.webSocketDebuggerUrl);context=browser.contexts()[0];await context.setOffline(offline);
 session=await browser.newBrowserCDPSession();session.on('Browser.downloadWillBegin',event=>downloads.set(event.guid,event));session.on('Browser.downloadProgress',event=>{if(event.state==='completed'){downloadWaiter?.resolve({...downloads.get(event.guid),...event});downloadWaiter=null;}if(event.state==='canceled')downloadWaiter?.reject(Error('Native download canceled'));});
 const folder=E+'/'+label+'-downloads';await fs.mkdir(folder,{recursive:true});await session.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:folder,eventsEnabled:true});pages.clear();
 records.push({stage:label,chromePid:chrome.pid,offlineBeforeFirstProductNavigation:offline});
}
async function closeChrome(label){if(!chrome)return;try{await session.send('Browser.close');}catch{}const exit=await chromeEnded;records.push({stage:label,chromeExit:exit});assert.equal(exit.code,0);browser=null;chrome=null;await chromeLog.close();}
async function newPage(c){const page=await context.newPage();await page.setViewportSize({width:1440,height:900});page.setDefaultTimeout(12000);page.on('pageerror',error=>errors.push({stage:phaseName,product:c.name,error:String(error)}));if(phaseName.includes('offline')){const network=await context.newCDPSession(page);await network.send('Network.enable');await network.send('Network.emulateNetworkConditionsByRule',{offline:true,matchedNetworkConditions:[{urlPattern:'',offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1}]});await network.send('Network.overrideNetworkState',{offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1,connectionType:'none'});records.push({stage:phaseName,product:c.name,offlineAtBlank:await page.evaluate(()=>navigator.onLine===false)});}pages.set(c.name,page);return page;}
async function selectFirst(page,c){
 if(c.name==='morrow')await page.locator('[data-job="MP-1043"]').click();
 if(c.name==='manri'){const data=JSON.parse(await fs.readFile(c.input,'utf8'));await page.locator('[data-studio-entry="'+data.inquiries[0].id+'"]').click();}
 if(c.name==='frame')await page.locator('[data-id="e999f59d-947c-4f13-9721-644a801de71a"]').click();
 if(c.name==='bookshop')await page.locator('#navDesk').click();
}
async function changeNote(page,c,suffix){
 await selectFirst(page,c);let original,updated;
 if(c.note){original=await page.locator(c.note).inputValue();updated=original+suffix;await page.locator(c.note).fill(updated);await page.locator(c.save).click();if(c.name==='frame')await page.waitForFunction(()=>document.querySelector('#save-job').textContent==='已儲存');await page.waitForTimeout(250);}
 else{await page.locator('tr[data-reservation]').first().locator('[data-action="edit-record"]').click();const field=page.locator('#recordEditForm [name="notes"]');original=await field.inputValue();updated=original+suffix;await field.fill(updated);await page.locator('#recordEditForm button[type="submit"]').click();await page.waitForFunction(()=>!document.querySelector('#recordEditForm'));await page.keyboard.press('Escape');}
 const saved=await workspace(page,c);await page.reload({waitUntil:'networkidle'});assert.deepEqual(business(c.name,await workspace(page,c)),business(c.name,saved),c.name+' true committed next-save reload');
 function hasString(v){if(v===updated)return true;if(v&&typeof v==='object')return Object.values(v).some(hasString);return false;}assert.ok(hasString(saved),c.name+' complete appended note committed');return {before:original,after:updated,state:saved};
}
async function exportAll(page,c,label){
 let result;
 if(c.name==='morrow'){await page.locator('#workspace-menu summary').click();result=await nativeDownload(()=>page.locator('#export').click());}
 if(c.name==='manri'){await page.locator('#studio-transfer summary').click();result=await nativeDownload(()=>page.locator('#studio-export').click());}
 if(c.name==='frame'){await page.locator('#data-open').click();result=await nativeDownload(()=>page.locator('#export-workspace').click());await page.keyboard.press('Escape');}
 if(c.name==='bookshop'){await page.getByRole('button',{name:'資料與移轉',exact:true}).click();result=await nativeDownload(()=>page.getByRole('button',{name:'匯出全部資料',exact:true}).click());await page.getByRole('button',{name:'完成',exact:true}).click();}
 const bytes=await fs.readFile(result.filePath),value=JSON.parse(bytes.toString('utf8')),file=E+'/'+label+'-'+c.name+'-native-export.json';await fs.writeFile(file,bytes);
 const state=await workspace(page,c),payload=c.name==='bookshop'?value.data:value;
 assert.deepEqual(business(c.name,payload),business(c.name,state),c.name+' native export includes full committed and pending work');
 records.push({stage:label,product:c.name,nativeExport:{...result,evidenceFile:file,bytes:bytes.length},fullWorkspaceEqual:true});
 return {file,value,state};
}
function originalPool(v,result=[]){if(typeof v==='string'){if(v.startsWith('data:')){const i=v.indexOf(',');try{result.push(Buffer.from(v.slice(i+1),v.slice(0,i).includes(';base64')?'base64':'utf8'));if(!v.slice(0,i).includes(';base64'))result[result.length-1]=Buffer.from(decodeURIComponent(v.slice(i+1)));}catch{}}else if(/^\s*<svg/.test(v))result.push(Buffer.from(v));}else if(v&&typeof v==='object')for(const x of Object.values(v))originalPool(x,result);return result;}
async function verifyOriginal(page,c,selector,originals,label){
 const image=page.locator(selector);await image.waitFor({state:'visible'});await page.waitForFunction(selector=>{const i=document.querySelector(selector);return i?.complete&&i.naturalWidth>0;},selector);const dimensions=await image.evaluate(i=>({width:i.naturalWidth,height:i.naturalHeight}));
 const button=c.name==='morrow'?'#download-original':c.name==='manri'?'#studio-media-download':'#photo-download';
 const download=await nativeDownload(()=>page.locator(button).click());const bytes=await fs.readFile(download.filePath);assert.ok(originals.some(x=>x.equals(bytes)),c.name+' '+label+' original download bytes');records.push({stage:phaseName,product:c.name,original:label,dimensions,nativeDownload:download,bytes:bytes.length,originalBytesEqual:true});
}
async function originals(page,c){
 const input=JSON.parse(await fs.readFile(c.input,'utf8')),pool=originalPool(input);
 if(c.name==='morrow'){for(const j of input.jobs){await page.locator('[data-job="'+j.id+'"]').click();await page.locator('#open-art').click();await verifyOriginal(page,c,'#full-art',pool,j.art);await page.locator('[data-close="art-dialog"]').click();}}
 if(c.name==='manri'){for(const entry of input.inquiries){await page.locator('[data-studio-entry="'+entry.id+'"]').click();for(const media of entry.inquiry.clientReferences){await page.locator('[data-studio-media="'+media.id+'"]').click();await verifyOriginal(page,c,'#studio-media-image',pool,media.name);await page.locator('#studio-media-close').click();}}}
 if(c.name==='frame'){for(const job of input.records.filter(x=>!x.sample&&x.photo)){await page.locator('[data-id="'+job.id+'"]').click();await page.locator('#photo-preview').click();await verifyOriginal(page,c,'#photo-full',pool,job.photo.name);await page.locator('[data-close="photo-dialog"]').click();}}
 if(c.name==='bookshop'){await page.locator('#navShelf').click();for(const book of input.data.books.filter(x=>x.coverMedia)){await page.locator('[data-action="book"][data-id="'+book.id+'"]').first().click();const download=await nativeDownload(()=>page.locator('.cover-original').click());const bytes=await fs.readFile(download.filePath);assert.ok(pool.some(x=>x.equals(bytes)),c.name+' original cover bytes');records.push({stage:phaseName,product:c.name,original:book.coverMedia.name,nativeDownload:download,bytes:bytes.length,originalBytesEqual:true});await page.keyboard.press('Escape');}}
 await selectFirst(page,c);
}
async function offlineProbe(page,c){const net=await context.newCDPSession(page),failed=[];await net.send('Network.enable');net.on('Network.loadingFailed',e=>failed.push({errorText:e.errorText,type:e.type}));await net.send('Network.setBypassServiceWorker',{bypass:true});const value=await page.evaluate(async()=>{try{const r=await fetch('/__native277_offline_probe__',{cache:'no-store'});return {requestCompleted:true,status:r.status,navigatorOnline:navigator.onLine};}catch(e){return {requestCompleted:false,error:String(e),navigatorOnline:navigator.onLine};}});await net.send('Network.setBypassServiceWorker',{bypass:false});records.push({stage:phaseName,product:c.name,offlineProbe:value,failed});assert.equal(value.requestCompleted,false);assert.ok(failed.some(e=>e.errorText==='net::ERR_INTERNET_DISCONNECTED'),'actual offline request failure');}

try{
 await fs.mkdir(E,{recursive:true});for(const c of configs){const file=R+'/evidence/v08/ordinary-refinement-277/native-continuity-3/seed-'+c.name+'-native-export.json',value=JSON.parse(await fs.readFile(file,'utf8')),state=c.name==='bookshop'?value.data:value;archives.set(c.name,{file,value,state});expected.set(c.name,business(c.name,state));}records.push({seedSource:'native-continuity-3: complete native import, original downloads and complete export; Chrome and server closed'});
 phaseName='cold-offline';await openChrome('profile-main','cold-offline',true);
 for(const c of configs){const page=await newPage(c);await page.goto('http://127.0.0.1:25496/after/'+c.route,{waitUntil:'networkidle'});await page.waitForTimeout(200);await offlineProbe(page,c);assert.deepEqual(business(c.name,await workspace(page,c)),expected.get(c.name),c.name+' whole Chrome/server cold offline full work');const archive=await exportAll(page,c,'cold-offline');assert.deepEqual(business(c.name,archive.state),expected.get(c.name));await page.screenshot({path:E+'/cold-offline-'+c.name+'.png'});records.push({stage:phaseName,product:c.name,serverStopped:true,fullWorkspaceEqual:true});console.log(JSON.stringify({stage:phaseName,product:c.name,complete:true}));}
 await closeChrome('cold-offline-close');await startServer();phaseName='fresh-import';await openChrome('profile-fresh','fresh-import');
 for(const original of configs){const c={...original,input:archives.get(original.name).file};const page=await newPage(c);await bootstrap(page,c,'after');assert.deepEqual(business(c.name,await workspace(page,c)),expected.get(c.name),c.name+' fresh native import complete work');const change=await changeNote(page,c,'\n全新環境接續：已實際儲存下一筆。');await fs.writeFile(E+'/fresh-'+c.name+'-next-save.json',JSON.stringify(change,null,2)+'\n');const archive=await exportAll(page,c,'fresh-next-save');expected.set(c.name,business(c.name,archive.state));await page.screenshot({path:E+'/fresh-next-save-'+c.name+'.png'});records.push({stage:phaseName,product:c.name,fullImportEqual:true,nextSaveReloadEqual:true});console.log(JSON.stringify({stage:phaseName,product:c.name,complete:true}));}
 await closeChrome('fresh-import-close');await stopServer();phaseName='fresh-cold-offline';await openChrome('profile-fresh','fresh-cold-offline',true);
 for(const c of configs){const page=await newPage(c);await page.goto('http://127.0.0.1:25496/after/'+c.route,{waitUntil:'networkidle'});await page.waitForTimeout(200);await offlineProbe(page,c);assert.deepEqual(business(c.name,await workspace(page,c)),expected.get(c.name),c.name+' fresh genuinely submitted next-save cold offline');records.push({stage:phaseName,product:c.name,nextCommittedSaveEqual:true,serverStopped:true});}
 assert.deepEqual(errors,[]);await closeChrome('fresh-cold-offline-close');await fs.writeFile(E+'/results.json',JSON.stringify({complete:true,records,errors},null,2)+'\n');console.log(JSON.stringify({complete:true,originalDownloads:records.filter(x=>x.originalBytesEqual).length,errors}));
}catch(error){await fs.writeFile(E+'/failure.json',JSON.stringify({stage:phaseName,error:String(error),stack:error.stack,records,errors},null,2)+'\n');throw error;}
finally{if(chrome)await closeChrome('finally-close');await stopServer();await fs.writeFile(E+'/resource-close.json',JSON.stringify({records,closed:true},null,2)+'\n');}
