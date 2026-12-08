import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
const ROOT='/home/nvidia/ping/productive-ui',W=ROOT+'/.artifacts/skill-refinement-268',OUT=ROOT+'/evidence/v08/skill-refinement-268/native-1';
const {chromium}=createRequire(ROOT+'/package.json')('playwright');
const CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const input=JSON.parse(await fs.readFile(ROOT+'/evidence/v08/skill-refinement-268/input-native-work.json','utf8'));
const ali=input.records.find(r=>r.pet.includes('阿栗')),matcha=input.records.find(r=>r.pet.includes('抹茶')&&r.status==='done');
const report={complete:false,screens:[],exports:[],originals:[],continuity:[],enlargement:[]};
const servers=new Set(),contexts=new Set();
await fs.mkdir(OUT,{recursive:true});
async function stop(s){if(!s||s.exitCode!==null)return;const done=once(s,'exit');s.kill('SIGTERM');await done;servers.delete(s)}
async function serve(side,port){
 const log=await fs.open(OUT+'/'+side+'-server-'+Date.now()+'.log','w');
 const s=spawn('/usr/bin/python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',W+'/'+side+'/app'],{stdio:['ignore',log.fd,log.fd]});servers.add(s);await log.close();
 for(let i=0;i<60;i++){if(s.exitCode!==null)throw Error('server exited '+s.exitCode);try{const r=await fetch('http://127.0.0.1:'+port+'/');if(r.ok)return s}catch{}await new Promise(r=>setTimeout(r,100))}
 throw Error('server did not start');
}
async function launch(profile,width=1440,height=1000){
 const context=await chromium.launchPersistentContext(W+'/profiles/'+profile,{headless:true,executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage'],viewport:{width,height},locale:'zh-TW',acceptDownloads:true});
 contexts.add(context);const page=context.pages()[0]||await context.newPage();page.setDefaultTimeout(12000);return {context,page};
}
async function close(c){await c.close();contexts.delete(c)}
async function importWork(page,port,file=ROOT+'/evidence/v08/skill-refinement-268/input-native-work.json'){
 await page.goto('http://127.0.0.1:'+port+'/');await page.locator('#dataBtn').click();await page.locator('#importFile').setInputFiles(file);await page.locator('#importBtn').click();await page.locator('#dataDialog').waitFor({state:'hidden'});
 await page.locator('#day').fill(ali.date);await page.locator('#day').press('Tab');await page.locator('[data-open="'+ali.id+'"]').waitFor({state:'attached'});
}
async function openAli(page){if(await page.locator('[data-back]').isVisible())await page.locator('[data-back]').click();await page.locator('[data-open="'+ali.id+'"]').click();await page.locator('.record-title h1').waitFor();}
async function snapshot(page,name){
 await page.evaluate(()=>document.fonts.ready);
 const data=await page.evaluate(()=>({url:location.href,width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth,scrollY,active:{tag:document.activeElement.tagName,text:document.activeElement.textContent?.slice(0,100),name:document.activeElement.getAttribute('name')},title:document.querySelector('.record-title h1')?.textContent||null,day:document.querySelector('#day').value,query:document.querySelector('#search').value,visible:document.body.innerText,editor:document.querySelector('#editor').open,quick:document.querySelector('#editor').classList.contains('quick-editor'),visibleEditorFields:[...document.querySelectorAll('#bookingForm input,#bookingForm textarea')].filter(e=>e.getBoundingClientRect().height&&e.checkVisibility()).map(e=>{const r=e.getBoundingClientRect();return {name:e.name,y:r.y,height:r.height,font:getComputedStyle(e).fontSize}})}));
 await page.screenshot({path:OUT+'/'+name+'.png'});await fs.writeFile(OUT+'/'+name+'.json',JSON.stringify(data,null,2)+'\n');report.screens.push({name,...data});return data;
}
function business(x){return {records:x.records,drafts:x.drafts}}
async function exportWork(page,name){
 await page.locator('#dataBtn').click();const downloadPromise=page.waitForEvent('download');await page.locator('#exportBtn').click();const download=await downloadPromise,p=OUT+'/'+name+'.json';await download.saveAs(p);await page.locator('#dataDialog [data-close]').click();
 const data=JSON.parse(await fs.readFile(p,'utf8'));report.exports.push({name,path:p,records:data.records.length,drafts:data.drafts.length});return {data,path:p};
}
async function settleSave(page){await page.locator('#saveBooking').click();await page.locator('#editor').waitFor({state:'hidden'});await page.locator('#toast').filter({hasText:'預約已更正'}).waitFor();}
async function setPlace(page){await page.setViewportSize({width:1440,height:1000});await page.locator('#search').fill('阿栗');await page.mouse.move(1100,650);await page.mouse.wheel(0,520);await page.waitForTimeout(180);return page.evaluate(()=>({title:document.querySelector('.record-title h1')?.textContent,selected:document.querySelector('[data-open][aria-pressed=true]')?.dataset.open,query:document.querySelector('#search').value,day:document.querySelector('#day').value,scrollY}));}
function chromePids(profile){
 return execFileSync('ps',['-eo','pid,args'],{encoding:'utf8'}).split('\n').filter(l=>l.includes('--user-data-dir='+W+'/profiles/'+profile)).map(l=>+l.trim().split(/\s+/)[0]);
}
async function inspectOriginal(page,record,name){
 await page.setViewportSize({width:1440,height:1000});await page.locator('#search').fill('');await page.locator('#day').fill(record.date);await page.locator('#day').press('Tab');await page.locator('[data-open="'+record.id+'"]').click();
 const original=record.images[0],link=page.locator('.media-list a[download]').filter({hasText:'下載原圖'}).first(),downloadPromise=page.waitForEvent('download');await link.click();const download=await downloadPromise,p=OUT+'/'+name+'.jpg';await download.saveAs(p);
 const bytes=Buffer.from(original.data.slice(original.data.indexOf(',')+1),'base64');assert.deepEqual(await fs.readFile(p),bytes);
 const doc=await page.context().newPage();await doc.goto('file://'+p);await doc.locator('img').waitFor();const size=await doc.locator('img').evaluate(i=>({width:i.naturalWidth,height:i.naturalHeight}));await doc.screenshot({path:OUT+'/'+name+'-open.png'});await doc.close();report.originals.push({name,path:p,exactOriginal:true,...size});
}
try{
 for(const side of ['before','candidate']){
  const port=side==='before'?25460:25461;let server=await serve(side,port);let {context,page}=await launch(side);
  await importWork(page,port);await snapshot(page,side+'-entry-1440');
  for(const width of [390,320]){await page.setViewportSize({width,height:844});if(await page.locator('[data-back]').isVisible())await page.locator('[data-back]').click();await snapshot(page,side+'-list-'+width);}
  await page.setViewportSize({width:1440,height:1000});await page.locator('[data-open="'+matcha.id+'"]').click();await page.setViewportSize({width:320,height:740});await snapshot(page,side+'-completed-matcha-320');
  if(side==='candidate')assert.equal(await page.locator('.completed-time').innerText(),'11:35');
  await page.setViewportSize({width:1440,height:1000});await openAli(page);
  const unchanged=await exportWork(page,side+'-unchanged');assert.deepEqual(business(unchanged.data),business(input));
  for(const [width,height] of [[1440,1000],[390,844],[320,740]]){await page.setViewportSize({width,height});await page.evaluate(()=>scrollTo(0,0));await snapshot(page,side+'-record-'+width);}
  await page.setViewportSize({width:390,height:844});
  if(side==='before')await page.locator('[data-edit="'+ali.id+'"]').click();else await page.locator('[data-adjust="'+ali.id+'"][data-field=pickup]').click();
  const edit=await snapshot(page,side+'-pickup-editor-390');
  if(side==='candidate'){assert.equal(edit.quick,true);assert.deepEqual(edit.visibleEditorFields.map(x=>x.name),['pickup']);assert.equal(edit.active.name,'pickup');}
  await page.locator('#bookingForm [name=pickup]').fill('16:25');
  if(side==='candidate'){
   await page.locator('#closeEditor').click();await page.locator('#editor').waitFor({state:'hidden'});
   const pending=await exportWork(page,'candidate-quick-pending');assert.equal(pending.data.drafts.length,input.drafts.length+1);assert.deepEqual(pending.data.records,input.records);assert.deepEqual(pending.data.drafts.find(d=>d.id===input.drafts[0].id),input.drafts[0]);
   await page.locator('[data-adjust="'+ali.id+'"][data-field=pickup]').click();assert.equal(await page.locator('#bookingForm [name=pickup]').inputValue(),'16:25');assert.equal(await page.locator('#editor').evaluate(e=>e.classList.contains('quick-editor')),true);
  }
  await settleSave(page);const corrected=await exportWork(page,side+'-corrected');const a=corrected.data.records.find(r=>r.id===ali.id);
  assert.equal(a.pickup,'16:25');for(const k of Object.keys(ali))if(!['pickup','updated','history'].includes(k))assert.deepEqual(a[k],ali[k],k);
  assert.deepEqual(a.history.slice(0,-1),ali.history);assert.deepEqual(corrected.data.drafts,input.drafts);assert.deepEqual(corrected.data.records.filter(r=>r.id!==ali.id),input.records.filter(r=>r.id!==ali.id));
  if(side==='candidate'){
   await page.setViewportSize({width:1440,height:1000});await page.locator('#search').click();let reached=false;
   for(let i=0;i<18;i++){await page.keyboard.press('Tab');const id=await page.evaluate(()=>document.activeElement.dataset.open);if(id===ali.id){reached=true;break}}assert.equal(reached,true);
   await page.keyboard.press('Enter');const focus=await snapshot(page,'candidate-keyboard-open');assert.equal(focus.active.tag,'H1');assert.equal(focus.title,ali.pet);
  }
  const place=await setPlace(page),oldServer=server.pid,oldChrome=chromePids(side);await close(context);await stop(server);
  assert.deepEqual(chromePids(side),[]);server=await serve(side,port);({context,page}=await launch(side));await page.goto('http://127.0.0.1:'+port+'/');await page.waitForTimeout(220);
  const reopened=await snapshot(page,side+'-cold-return');const continuity={side,oldServer,newServer:server.pid,oldChrome,ownedChromeGone:true,placeBefore:place,placeAfter:{title:reopened.title,query:reopened.query,day:reopened.day,scrollY:reopened.scrollY}};
  assert.notEqual(oldServer,server.pid);
  if(side==='candidate'){
   assert.equal(reopened.title,ali.pet);assert.equal(reopened.query,'阿栗');assert.equal(reopened.day,ali.date);assert.ok(Math.abs(reopened.scrollY-place.scrollY)<=2);
   await context.setOffline(true);await page.reload();await page.locator('[data-adjust="'+ali.id+'"][data-field=pickup]').click();await page.locator('#bookingForm [name=pickup]').fill('16:30');await settleSave(page);await page.reload();
   const offline=await exportWork(page,'candidate-offline');assert.equal(offline.data.records.find(r=>r.id===ali.id).pickup,'16:30');assert.deepEqual(offline.data.drafts,input.drafts);await snapshot(page,'candidate-offline-reopened');await context.setOffline(false);
   const fresh=await launch('fresh');await importWork(fresh.page,port,offline.path);const restored=await exportWork(fresh.page,'candidate-fresh-restored');assert.deepEqual(business(restored.data),business(offline.data));
   await inspectOriginal(fresh.page,matcha,'candidate-original-matcha');await inspectOriginal(fresh.page,ali,'candidate-original-ali');
   await fresh.page.locator('[data-adjust="'+ali.id+'"][data-field=pickup]').click();await fresh.page.locator('#bookingForm [name=pickup]').fill('16:35');await settleSave(fresh.page);await fresh.page.reload();const next=await exportWork(fresh.page,'candidate-restored-next-edit');assert.equal(next.data.records.find(r=>r.id===ali.id).pickup,'16:35');assert.deepEqual(next.data.drafts,input.drafts);
   for(const width of [390,320])for(const includeRoot of [true,false]){
    await fresh.page.setViewportSize({width,height:844});await fresh.page.reload();await fresh.page.locator('[data-adjust="'+ali.id+'"][data-field=pickup]').click();
    const enlarged=await fresh.page.evaluate(includeRoot=>{const rows=[...document.querySelectorAll('*')].filter(e=>includeRoot||e!==document.documentElement).map(e=>{const s=getComputedStyle(e);return {e,font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight)}});for(const r of rows){if(Number.isFinite(r.font))r.e.style.setProperty('font-size',r.font*2+'px','important');if(Number.isFinite(r.line))r.e.style.setProperty('line-height',r.line*2+'px','important')}return {includeRoot,elements:rows.length,mismatches:rows.filter(r=>Number.isFinite(r.font)&&Math.abs(parseFloat(getComputedStyle(r.e).fontSize)-r.font*2)>.1).length}},includeRoot);
    const image=await snapshot(fresh.page,'candidate-text200-'+width+'-'+(includeRoot?'root':'fixed-root'));assert.equal(image.overflow,false);assert.equal(enlarged.mismatches,0);
    await fresh.page.locator('#bookingForm [name=pickup]').fill('16:40');await settleSave(fresh.page);report.enlargement.push({width,...enlarged,actualCorrectionSaved:true});
   }
   await fresh.page.reload();await fresh.page.locator('[data-start="'+ali.id+'"]').click();await fresh.page.locator('[data-complete="'+ali.id+'"]').click();await fresh.page.locator('#visitForm [name=visitNotes]').fill(ali.pickupNote+'\n已與家長逐項確認，完整交還隨身物品。');await fresh.page.locator('#visitForm [name=actualPickup]').fill('16:43');await fresh.page.locator('#visitForm button[type=submit]').click();await fresh.page.locator('#visitDialog').waitFor({state:'hidden'});assert.equal(await fresh.page.locator('.completed-time').innerText(),'16:43');assert.equal(await fresh.page.locator('.planned-time').innerText(),'預計 16:40');const completed=await exportWork(fresh.page,'candidate-completed-next-work');assert.equal(completed.data.records.find(r=>r.id===ali.id).actualPickup,'16:43');assert.deepEqual(completed.data.drafts,input.drafts);await snapshot(fresh.page,'candidate-actual-completed-320');
   await close(fresh.context);continuity.offlineCorrection=true;continuity.freshRestoreAndNextEdit=true;
  }
  report.continuity.push(continuity);await close(context);await stop(server);
 }
 report.complete=true;console.log(JSON.stringify({complete:true,screens:report.screens.length,exports:report.exports.length,originals:report.originals.length,text200:report.enlargement.length}));
}catch(error){report.error={message:error.message,stack:error.stack};console.error(error);process.exitCode=1}
finally{for(const context of contexts)await context.close().catch(()=>{});for(const server of servers)await stop(server);await fs.writeFile(OUT+'/results.json',JSON.stringify(report,null,2)+'\n')}
