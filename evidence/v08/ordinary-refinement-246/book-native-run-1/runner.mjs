import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {enlargeText,observeEnlargedText,restoreText} from './text-enlargement.f1.mjs';
const repo=process.cwd(), out=path.join(repo,'evidence/v08/ordinary-refinement-246/book-native-run-1');
const require=createRequire(path.join(repo,'package.json')), {chromium}=require('playwright');
const ax=require('@axe-core/playwright'), AxeBuilder=ax.default||ax;
const original=JSON.parse(await fs.readFile(path.join(out,'inputs/bookshop.json'),'utf8'));
const book=original.data.books.find(x=>x.coverMedia);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.json':'application/json'};
const roots={
 before:path.join(repo,'.artifacts/ordinary-cold-242/source/docs/studies/plain-brief-bookshop'),
 after:path.join(repo,'.artifacts/ordinary-refinement-246/candidate/docs/studies/plain-brief-bookshop'),
 portable:path.join(repo,'.artifacts/ordinary-refinement-246/portable')
};
const servers={}, all=[],contexts=[];
for(const [i,[variant,root]] of Object.entries(roots).entries()){
 const s=http.createServer(async(req,res)=>{try{let file=path.join(root,decodeURIComponent(new URL(req.url,'http://local').pathname));if((await fs.stat(file)).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(await fs.readFile(file));}catch{res.writeHead(404);res.end();}});
 await new Promise(resolve=>s.listen(25034+i,'127.0.0.1',resolve));servers[variant]={s,url:'http://127.0.0.1:'+(25034+i)+(variant==='portable'?'/':'/refinement-18/')};
}
const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true});
async function save(file,value){await fs.writeFile(file,JSON.stringify(value,null,2)+'\n');}
async function run(variant,viewport){
 const id=variant+'-bookshop-'+viewport.width, dir=path.join(out,id);await fs.mkdir(dir,{recursive:true});
 const record={id,variant,viewport,completed:false,checks:[],observations:[],screens:[],pageErrors:[],auditFindings:[]};all.push(record);
 const context=await browser.newContext({viewport,locale:'zh-TW',timezoneId:'Asia/Taipei',acceptDownloads:true,reducedMotion:'reduce'});contexts.push(context);
 const p=await context.newPage();p.setDefaultTimeout(12000);p.on('pageerror',error=>record.pageErrors.push(String(error)));
 const check=(name,condition,detail={})=>{record.checks.push({name,passed:!!condition,...detail});assert.ok(condition,name);};
 const same=(name,a,b)=>{assert.deepEqual(a,b,name);record.checks.push({name,passed:true});};
 const screen=async name=>{await p.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);});await p.screenshot({path:path.join(dir,name+'.jpg'),type:'jpeg',quality:82});record.screens.push(name+'.jpg');};
 const download=async(selector,name)=>{const pending=p.waitForEvent('download');await p.locator(selector).click();const d=await pending;const file=path.join(dir,name);await d.saveAs(file);return fs.readFile(file);};
 const close=async()=>{if(await p.locator('#modal').isVisible())await p.locator('#modal [data-action="close"]').last().click();};
 const data=async()=>{await close();await p.locator('#navBooks').click();await p.getByRole('button',{name:'資料與移轉',exact:true}).click();};
 const exportAll=async name=>{await data();return JSON.parse((await download('[data-action="export"]',name)).toString());};
 const importAll=async()=>{await data();await p.locator('#backupFile').setInputFiles(path.join(out,'inputs/bookshop.json'));await p.locator('[data-action="confirm-import"]').click();await p.waitForFunction(()=>document.querySelector('#dialogFeedback')?.textContent.startsWith('資料已匯入'));};
 const openBook=async id=>{await close();await p.locator('#navShelf').click();await p.locator('.cover-button[data-id="'+id+'"]').click();await p.locator('.detail-cover').waitFor();};
 const geometry=()=>p.evaluate(()=>{const selectors=['#modal','.dialog-body','.detail-layout','.detail-copy','.detail-cover','.detail-cover>.cover','.detail-description','.dialog-footer'];const values={};for(const s of selectors){const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);values[s]={x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,fontSize:c.fontSize,flexBasis:c.flexBasis};}return values;});
 const audit=async name=>{const result=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();const violations=result.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))}));await save(path.join(dir,'axe-'+name+'.json'),violations);record.auditFindings.push({name,violations});};
 try{
  await p.clock.setFixedTime(new Date('2026-12-08T06:00:00Z'));
  await p.goto(servers[variant].url);await p.locator('.cover-button').first().waitFor();await importAll();
  const imported=await exportAll('01-imported-native.json');same('every original native value survives import and export',imported.data,original.data);
  await openBook('river');await screen('02-river-detail');const river=await geometry();await save(path.join(dir,'02-river-geometry.json'),river);
  const width=river['.detail-cover>.cover'].width, gap=river['.detail-cover'].y-river['.detail-copy'].bottom;
  if(variant==='before')record.observations.push({name:'frozen cover geometry',width,metadataToCoverGap:gap});
  else{check('detail cover has useful visible width',width>=120,{width});if(viewport.width<761)check('metadata sits next to the visible cover without blank flex growth',gap>=0&&gap<=48,{gap});}
  await audit('river-detail');
  await openBook(book.id);await screen('03-native-cover-detail');same('complete custom title is visible',await p.locator('#book-detail-title').textContent(),book.title);
  same('complete author is visible',await p.locator('.detail-copy .book-author').textContent(),book.author);
  same('complete description is visible',await p.locator('.detail-description').textContent(),book.description);
  const media=await download('.detail-cover .cover-original','04-original-cover.png');check('original cover download retains native image bytes',media.equals(Buffer.from(book.coverMedia.dataURL.split(',')[1],'base64')),{bytes:media.length});
  for(const includeRoot of [false,true]){
   const label=includeRoot?'root2x':'descendants2x',fontReport=await p.evaluate(enlargeText,{factor:2,includeRoot});await save(path.join(dir,label+'-fonts.json'),fontReport);
   check(label+' exact two-times text applied',fontReport.complete,{fontMismatchCount:fontReport.fontMismatchCount,appearanceMismatchCount:fontReport.appearanceMismatchCount});
   await p.locator('#book-detail-title').focus();await screen(label+'-title');
   await p.locator('.detail-cover .cover-original').focus();await p.locator('.detail-cover .cover-original').press('Tab');
   await screen(label+'-action');const g=await geometry();await save(path.join(dir,label+'-geometry.json'),g);
   check(label+' dialog has no horizontal overflow',g['#modal'].scrollWidth<=g['#modal'].clientWidth+1,{modal:g['#modal']});
   const focus=await p.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return {name:e.getAttribute('aria-label')||e.textContent.trim(),x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,visible:r.width>0&&r.height>0&&r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight+1};});
   await save(path.join(dir,label+'-keyboard-action.json'),focus);check(label+' next native action remains keyboard-visible',focus.visible,focus);
   await save(path.join(dir,label+'-observed-fonts.json'),await p.evaluate(observeEnlargedText,label));await p.evaluate(restoreText);
  }
  await p.locator('.dialog-footer [data-action="add"]').click();
  await p.locator('.dialog-footer [data-action="cart"]').click();
  const customer='林以安 — 完整原稿 246',contact='0912345678 / yian.lin@example.test',notes='週六下午取書，若有書腰請保留。\n246：保留完整原始書封與中英完整備註。';
  await p.locator('#customerName').fill(customer);await p.locator('#customerContact').fill(contact);await p.locator('#reservationNotes').fill(notes);await p.locator('#pickupDate').fill('2026-12-12');await p.locator('#pickupDate').press('Tab');
  await p.waitForFunction(()=>document.querySelector('#draftState')?.dataset.label==='草稿已留在這台電腦');
  const draft=await exportAll('05-pending-reservation.json');same('all saved records stay unchanged while completing a draft',draft.data.reservations,original.data.reservations);
  same('complete pending reservation retains all values',draft.data.draft,{items:[{bookId:book.id,qty:1}],name:customer,contact,pickupDate:'2026-12-12',notes});
  await close();await p.locator('#cartButton').click();await p.reload();await p.locator('#cartButton').click();
  same('full note recovers after reload',await p.locator('#reservationNotes').inputValue(),notes);
  await p.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await p.reload();await p.locator('#cartButton').click();
  same('full pending note recovers offline',await p.locator('#reservationNotes').inputValue(),notes);await context.setOffline(false);
  await p.locator('#reserveSubmit').click();await p.waitForFunction(()=>document.querySelector('#dialogTitle')?.textContent==='預留成功');
  await screen('06-reservation-receipt');const receipt=(await download('[data-action="receipt-download"]','07-receipt.txt')).toString();check('receipt contains complete original title, contact and multiline note',[book.title,customer,contact,notes].every(x=>receipt.includes(x)));
  await audit('completed-reservation');const saved=await exportAll('08-completed-native.json');
  same('complete original book collection retained',saved.data.books,original.data.books);same('every pre-existing reservation retained',saved.data.reservations.slice(0,-1),original.data.reservations);
  const added=saved.data.reservations.at(-1);same('reserved copy retains original complete cover metadata and bytes',added.items[0].coverMedia,book.coverMedia);same('saved receipt retains full user values',{name:added.name,contact:added.contact,pickupDate:added.pickupDate,notes:added.notes},{name:customer,contact,pickupDate:'2026-12-12',notes});
  same('unrelated original pending record edits retained',saved.data.recordDrafts,original.data.recordDrafts);same('unrelated native book draft retained',saved.data.bookDraft,original.data.bookDraft);same('original shop retained',saved.data.shop,original.data.shop);
  check('page errors remain empty',record.pageErrors.length===0);record.completed=true;
 }catch(error){record.error=String(error.stack||error);try{await screen('failure');}catch{}}
 finally{await context.close();await save(path.join(dir,'result.json'),record);console.log(JSON.stringify({id,completed:record.completed,checks:record.checks.length,error:record.error}));}
}
try{
 for(const viewport of [{width:1440,height:960},{width:390,height:844},{width:320,height:568}])for(const variant of ['before','after'])await run(variant,viewport);
 await run('portable',{width:390,height:844});
 const failures=all.filter(x=>!x.completed),violations=all.flatMap(x=>x.auditFindings.flatMap(a=>a.violations.map(v=>({case:x.id,state:a.name,...v}))));
 await save(path.join(out,'summary.json'),{total:all.length,completed:all.length-failures.length,failures:failures.map(x=>({id:x.id,error:x.error})),auditFindings:violations,cases:all});
 console.log(JSON.stringify({total:all.length,completed:all.length-failures.length,auditFindings:violations.length}));process.exitCode=failures.length?2:0;
}finally{await browser.close();for(const {s}of Object.values(servers))await new Promise(resolve=>s.close(resolve));await save(path.join(out,'cleanup.json'),{browserClosed:true,contextsClosed:contexts.length,serversClosed:true,ports:[25034,25035,25036]});}
