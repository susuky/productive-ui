import { chromium } from 'playwright';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { auditInterface } from '../input/productive-ui/scripts/audit-interface.mjs';
import { measureWorkspace } from '../input/productive-ui/scripts/measure-workspace.mjs';
const root='docs/studies/current-input/new-product/',base='http://127.0.0.1:5840/studies/current-input/new-product/app/';
const KEY='aftertaste.notes.v1';
const result={startedAt:new Date().toISOString(),steps:[],pageErrors:[],audits:{},measurements:{}};
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const contexts=[];
async function context(opts={}){const c=await browser.newContext(opts);contexts.push(c);c.on('page',p=>p.on('pageerror',e=>result.pageErrors.push(e.message)));return c;}
async function step(name,fn){try{const value=await fn();result.steps.push({name,status:'passed',...(value?{observed:value}:{})});console.log('PASS '+name);}catch(e){result.steps.push({name,status:'failed',error:e.message});throw e;}}
async function shot(p,name,fullPage=false){await p.screenshot({path:root+'evidence/'+name+'.png',fullPage});}
async function audit(p,name,selector='body'){const a=await p.evaluate(auditInterface,{root:selector});result.audits[name]=a;assert.deepEqual(a.findings,[],name+' rendered audit');}
async function chooseMenu(p,button){await p.locator('#dataMenu summary').click();await p.getByRole('button',{name:button,exact:true}).click();}
async function count(p){return p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]').length,KEY);}
async function fillField(p,name,value){await p.locator('#noteForm [name="'+name+'"]').fill(String(value));}
let main;
try{
 const desktop=await context({viewport:{width:1440,height:900},timezoneId:'UTC'});main=await desktop.newPage();
 await step('Desktop entry and visible coffee identity',async()=>{
  await main.goto(base);await main.locator('.note').first().waitFor();assert.equal(await main.locator('.note').count(),6);
  assert.match(await main.locator('.detail-title').innerText(),/果丁丁/);
  await audit(main,'desktop-default');await shot(main,'desktop-final');
  result.measurements.desktop=await main.evaluate(measureWorkspace,{workspace:'#journal',records:'.note',text:'.note-title'});
  return {notes:6,viewport:'1440 × 900'};
 });
 await step('Create with bean, custom flavor, preference and recipe',async()=>{
  await main.locator('#newNote').click();
  await fillField(main,'bean','晨光批次');await fillField(main,'origin','台灣');await fillField(main,'roaster','山邊小屋');
  await main.locator('[name="roast"]').selectOption('中淺焙');await main.locator('[name="process"]').selectOption('蜜處理');
  await main.locator('[name="method"]').selectOption('V60 手沖');
  await main.getByRole('radio',{name:'5 顆星，超喜歡',exact:true}).check();await main.locator('[name="favorite"]').check();
  await main.getByRole('button',{name:'蜂蜜',exact:true}).click();await main.locator('#customFlavor').fill('烏龍茶');await main.locator('#addFlavor').click();
  await fillField(main,'notes','茶香很乾淨，溫度降下來後有蜂蜜甜感。下次就照這個配方。');
  await main.locator('#recipeFields summary').click();
  for(const [k,v]of Object.entries({dose:17,water:255,temperature:92,duration:'2:35',grind:'手磨 23 格',recipe:'悶蒸 30 秒，三段注水至 255 g。'}))await fillField(main,k,v);
  await audit(main,'desktop-editor','#noteDialog');await shot(main,'desktop-editor');
  await main.getByRole('button',{name:'儲存筆記',exact:true}).click();
  await main.locator('#noteDialog').waitFor({state:'hidden'});assert.equal(await count(main),7);assert.match(await main.locator('.detail-title').innerText(),/晨光批次/);
  assert.match(await main.locator('.recipe-stats').innerText(),/255/);assert.match(await main.locator('.taste-tags').innerText(),/烏龍茶/);
  return {savedCount:7,customFlavor:'烏龍茶',ratio:'1:15'};
 });
 await step('Reload and edit the saved note',async()=>{
  await main.reload();assert.match(await main.locator('.detail-title').innerText(),/晨光批次/);
  await main.getByRole('button',{name:'編輯這杯',exact:true}).click();assert.equal(await main.locator('[name="dose"]').inputValue(),'17');
  await fillField(main,'bean','晨光批次・第二次嘗試');await main.getByRole('button',{name:'儲存筆記',exact:true}).click();await main.reload();
  assert.match(await main.locator('.detail-title').innerText(),/第二次嘗試/);assert.equal(await count(main),7);
 });
 await step('Search by flavor, favorite filter and empty search recovery',async()=>{
  await main.locator('#searchNotes').fill('烏龍茶');assert.equal(await main.locator('.note').count(),1);
  await main.locator('#favoriteNotes').click();assert.equal(await main.locator('.note').count(),1);
  await main.locator('#searchNotes').fill('不存在的咖啡 90210');assert.equal(await main.locator('.note').count(),0);
  await shot(main,'search-empty');assert.equal(await main.locator('#searchNotes').inputValue(),'不存在的咖啡 90210');
  await main.locator('#clearSearch').click();assert.equal(await main.locator('.note').count(),4);
  await main.locator('#allNotes').click();await main.locator('#methodFilter').selectOption('愛樂壓');assert.equal(await main.locator('.note').count(),1);
  await main.locator('#methodFilter').selectOption('');await main.locator('#sortNotes').selectOption('rating');
  assert.match(await main.locator('.note').first().innerText(),/5.0/);await main.locator('#sortNotes').selectOption('newest');
 });
 await step('Repeat preserves recipe and resets the new tasting',async()=>{
  await main.locator('.note').filter({hasText:'第二次嘗試'}).click();
  await main.getByRole('button',{name:'照這杯再沖',exact:true}).click();
  assert.equal(await main.locator('[name="bean"]').inputValue(),'晨光批次・第二次嘗試');
  assert.equal(await main.locator('[name="dose"]').inputValue(),'17');assert.equal(await main.locator('[name="water"]').inputValue(),'255');
  assert.equal(await main.locator('[name="notes"]').inputValue(),'');assert.equal(await main.locator('[name="favorite"]').isChecked(),false);
  assert.equal(await main.locator('#ratingStars input:checked').count(),0);assert.equal(await main.locator('#flavorOptions [aria-pressed="true"]').count(),0);
  await main.getByRole('radio',{name:'4 顆星，很喜歡',exact:true}).check();await main.getByRole('button',{name:'茶感',exact:true}).click();
  await fillField(main,'notes','這杯加快注水，茶感更清楚。');await main.getByRole('button',{name:'儲存筆記',exact:true}).click();
  assert.equal(await count(main),8);assert.match(await main.locator('.tasting-note').innerText(),/加快注水/);
 });
 await step('Archive, undo with focus, then restore from archive',async()=>{
  const id=new URL(main.url()).searchParams.get('note');
  await main.getByRole('button',{name:'封存這杯',exact:true}).click();assert.match(await main.locator('#appStatus').innerText(),/已封存/);
  await main.getByRole('button',{name:'復原',exact:true}).click();
  assert.equal(await main.evaluate(()=>document.activeElement?.dataset.open),id);
  await main.getByRole('button',{name:'封存這杯',exact:true}).click();await chooseMenu(main,'封存筆記 1');
  assert.equal(await main.locator('.note').count(),1);await main.locator('.note').click();
  await main.getByRole('button',{name:'還原這杯',exact:true}).click();assert.equal(await main.locator('.note').count(),0);
  await main.getByRole('button',{name:'回到品飲手記',exact:true}).click();assert.equal(await main.locator('.note').count(),8);
 });
 await step('Draft survives close and immediate reload',async()=>{
  await main.locator('#newNote').click();await fillField(main,'bean','週末還沒寫完的一杯');await fillField(main,'notes','記到一半先離開。');
  await main.getByRole('button',{name:'關閉並保留草稿',exact:true}).click();await main.reload();
  assert.equal(await main.locator('#newNote').innerText(),'繼續記錄');await main.locator('#newNote').click();
  assert.equal(await main.locator('[name="bean"]').inputValue(),'週末還沒寫完的一杯');assert.equal(await main.locator('[name="notes"]').inputValue(),'記到一半先離開。');
  await main.getByRole('button',{name:'儲存筆記',exact:true}).click();assert.equal(await count(main),9);
 });
 let exportPath=root+'evidence/export-fixture.json';
 await step('Export downloads the actual saved collection',async()=>{
  await main.locator('#dataMenu summary').click();const downloadPromise=main.waitForEvent('download');
  await main.getByRole('button',{name:'匯出筆記',exact:true}).click();const download=await downloadPromise;await download.saveAs(exportPath);
  const data=JSON.parse(await readFile(exportPath,'utf8'));assert.equal(data.notes.length,9);assert.ok(data.notes.some(n=>n.bean==='週末還沒寫完的一杯'));return {download:download.suggestedFilename(),notes:9};
 });
 const importedContext=await context({viewport:{width:1280,height:800},timezoneId:'UTC'});const imported=await importedContext.newPage();
 await imported.goto(base);await imported.evaluate(k=>localStorage.setItem(k,'[]'),KEY);await imported.reload();
 await step('True empty state and import through file chooser',async()=>{
  assert.equal(await imported.locator('.note').count(),0);await shot(imported,'empty-journal');
  await imported.locator('#dataMenu summary').click();const chooserPromise=imported.waitForEvent('filechooser');
  await imported.getByRole('button',{name:'匯入筆記',exact:true}).click();await(await chooserPromise).setFiles(exportPath);
  await imported.locator('.note').first().waitFor();assert.equal(await count(imported),9);
 });
 await step('Invalid import retains existing notes and exposes recovery',async()=>{
  await imported.locator('#dataMenu summary').click();const c=imported.waitForEvent('filechooser');await imported.getByRole('button',{name:'匯入筆記',exact:true}).click();
  await(await c).setFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"wrong":true}')});
  await imported.waitForFunction(()=>document.querySelector('#appStatus').textContent.includes('無法讀取'));assert.equal(await count(imported),9);
 });
 await step('Remove sample records while preserving personal notes; undo',async()=>{
  await chooseMenu(imported,'移除示範筆記');await imported.getByRole('button',{name:'移除示範',exact:true}).click();assert.equal(await count(imported),3);
  await imported.getByRole('button',{name:'復原',exact:true}).click();assert.equal(await count(imported),9);
 });
 await step('Offline reload, retrieval and new save',async()=>{
  await imported.evaluate(()=>navigator.serviceWorker.ready);await imported.reload();await imported.waitForFunction(()=>navigator.serviceWorker.controller);
  await importedContext.setOffline(true);await imported.reload();await imported.locator('.note').first().waitFor();
  await imported.locator('#searchNotes').fill('烏龍茶');assert.equal(await imported.locator('.note').count(),1);
  await imported.locator('#newNote').click();await fillField(imported,'bean','離線的一杯');await imported.getByRole('button',{name:'儲存筆記',exact:true}).click();
  assert.equal(await count(imported),10);await imported.reload();assert.match(await imported.locator('.detail-title').innerText(),/離線的一杯/);
  await importedContext.setOffline(false);return {reload:true,search:true,save:true};
 });
 const mobileContext=await context({viewport:{width:390,height:844},isMobile:true,hasTouch:true,timezoneId:'UTC'});const mobile=await mobileContext.newPage();
 await step('Mobile list, detail, Back/Forward and resize retain context',async()=>{
  await mobile.goto(base);assert.equal(await mobile.locator('#noteDetail').isVisible(),false);await shot(mobile,'mobile-final-list');await audit(mobile,'mobile-list');
  result.measurements.mobile=await mobile.evaluate(measureWorkspace,{workspace:'#noteList',records:'.note',text:'.note-title'});
  await mobile.locator('#searchNotes').fill('蜂蜜');assert.equal(await mobile.locator('.note').count(),1);await mobile.locator('.note').click();
  assert.equal(await mobile.locator('#noteDetail').isVisible(),true);await shot(mobile,'mobile-final-detail',true);await audit(mobile,'mobile-detail');
  await mobile.getByRole('button',{name:'筆記',exact:true}).click();await mobile.waitForFunction(()=>!new URL(location.href).searchParams.has('note'));
  assert.equal(await mobile.locator('#searchNotes').inputValue(),'蜂蜜');assert.equal(await mobile.locator('.note').count(),1);
  await mobile.goForward();assert.match(await mobile.locator('.detail-title').innerText(),/果丁丁/);
  await mobile.setViewportSize({width:1180,height:800});assert.equal(await mobile.locator('#noteList').isVisible(),true);assert.match(await mobile.locator('.detail-title').innerText(),/果丁丁/);
  await mobile.setViewportSize({width:390,height:844});assert.equal(await mobile.locator('#noteDetail').isVisible(),true);
 });
 await step('Short-phone failed save keeps input and reachable controls, then retry',async()=>{
  await mobile.getByRole('button',{name:'照這杯再沖',exact:true}).click();await fillField(mobile,'bean','儲存失敗後再試的一杯');await fillField(mobile,'notes','內容必須留著。');
  await mobile.setViewportSize({width:390,height:520});
  await mobile.evaluate(k=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k)throw new DOMException('Test quota failure','QuotaExceededError');return window.originalSetItem.call(this,key,value);};},KEY);
  await mobile.getByRole('button',{name:'儲存筆記',exact:true}).click();
  assert.equal(await mobile.locator('#noteDialog').isVisible(),true);assert.equal(await mobile.locator('[name="bean"]').inputValue(),'儲存失敗後再試的一杯');
  assert.match(await mobile.locator('#formStatus').innerText(),/沒有儲存成功/);
  const hits=await mobile.evaluate(()=>Object.fromEntries(['saveNote','closeForm','keepDraft'].map(id=>{const el=document.getElementById(id),r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return[id,{reachable:el===hit||el.contains(hit),y:r.y,bottom:r.bottom}]})));
  assert.ok(Object.values(hits).every(v=>v.reachable));await audit(mobile,'short-failed-save','#noteDialog');await shot(mobile,'mobile-save-failure');
  await mobile.getByRole('button',{name:'關閉並保留草稿',exact:true}).click();await mobile.locator('#newNote').click();
  assert.equal(await mobile.locator('[name="notes"]').inputValue(),'內容必須留著。');
  await mobile.evaluate(()=>{Storage.prototype.setItem=window.originalSetItem;});
  await mobile.getByRole('button',{name:'儲存筆記',exact:true}).click();await mobile.locator('#noteDialog').waitFor({state:'hidden'});assert.match(await mobile.locator('.detail-title').innerText(),/儲存失敗後再試/);
  await mobile.reload();assert.match(await mobile.locator('.detail-title').innerText(),/儲存失敗後再試/);return hits;
 });
 const keyContext=await context({viewport:{width:1280,height:720},timezoneId:'UTC'});const keyPage=await keyContext.newPage();await keyPage.goto(base);
 await step('Native dialog keyboard containment and draft Escape return',async()=>{
  await keyPage.locator('#newNote').focus();await keyPage.keyboard.press('Enter');
  for(let i=0;i<45;i++){await keyPage.keyboard.press('Tab');assert.equal(await keyPage.evaluate(()=>document.querySelector('#noteDialog').contains(document.activeElement)),true);}
  await keyPage.keyboard.press('Escape');assert.equal(await keyPage.locator('#noteDialog').isVisible(),false);
  assert.equal(await keyPage.evaluate(()=>document.activeElement.id),'newNote');
 });
 await step('Composition-state Enter preserves Chinese input; deliberate Enter saves',async()=>{
  await keyPage.locator('#newNote').click();await fillField(keyPage,'bean','中文組字測試');
  await keyPage.locator('[name="bean"]').dispatchEvent('compositionstart',{data:'咖啡'});await keyPage.keyboard.press('Enter');
  assert.equal(await keyPage.locator('#noteDialog').isVisible(),true);
  await keyPage.locator('[name="bean"]').dispatchEvent('compositionend',{data:'咖啡'});await keyPage.keyboard.press('Enter');
  await keyPage.locator('#noteDialog').waitFor({state:'hidden'});assert.match(await keyPage.locator('.detail-title').innerText(),/中文組字測試/);
  return {method:'Browser composition events plus real keyboard Enter; no OS IME automation'};
 });
 await step('Long CJK title and enlarged mobile text keep horizontal bounds',async()=>{
  await keyPage.getByRole('button',{name:'編輯這杯',exact:true}).click();await fillField(keyPage,'bean','阿里山山嵐莊園・冬季蜜處理・午後烏龍茶香與野花蜜的漫長尾韻');await keyPage.getByRole('button',{name:'儲存筆記',exact:true}).click();
  await keyPage.setViewportSize({width:390,height:844});await keyPage.evaluate(()=>document.documentElement.style.fontSize='200%');
  assert.equal(await keyPage.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),0);
  await shot(keyPage,'mobile-200-percent',true);await audit(keyPage,'mobile-enlarged-detail');
  await keyPage.getByRole('button',{name:'筆記',exact:true}).click();await keyPage.waitForFunction(()=>!new URL(location.href).searchParams.has('note'));
  assert.equal(await keyPage.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),0);
  await audit(keyPage,'mobile-enlarged-list');
 });
 await step('Final default and active layout captures',async()=>{
  const c=await context({viewport:{width:1440,height:900},timezoneId:'UTC'});const p=await c.newPage();await p.goto(base);await audit(p,'final-desktop');await shot(p,'desktop-final');
  await p.getByRole('button',{name:'照這杯再沖',exact:true}).click();await audit(p,'final-editor','#noteDialog');await shot(p,'desktop-final-editor');
  await p.setViewportSize({width:390,height:600});await audit(p,'final-short-editor','#noteDialog');await shot(p,'mobile-final-editor');
 });
 assert.deepEqual(result.pageErrors,[]);
 result.status='passed';
}catch(e){result.status='failed';result.failure=e.stack;console.error(e.stack);if(main)await shot(main,'journey-failure').catch(()=>{});process.exitCode=1;}
finally{result.finishedAt=new Date().toISOString();await writeFile(root+'evidence/journeys.json',JSON.stringify(result,null,2));await browser.close();console.log('RESULT '+result.status+'; '+result.steps.filter(s=>s.status==='passed').length+' passed; '+result.pageErrors.length+' page errors.');}
