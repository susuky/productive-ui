import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {auditInterface} from '../run-input/skill/scripts/audit-interface.mjs';
import {measureWorkspace} from '../run-input/skill/scripts/measure-workspace.mjs';
const base=new URL('../',import.meta.url).pathname;
const url='http://127.0.0.1:5840/studies/plain-brief-pottery/initial/app/?month=2026-12';
const report={started:new Date().toISOString(),steps:[],failures:[],console:[],states:[]};
fs.mkdirSync(base+'evidence/downloads',{recursive:true});
const browser=await chromium.launch();
let currentPage,currentStep='';
const save=()=>fs.writeFileSync(base+'run-log/browser-verification.json',JSON.stringify(report,null,2));
async function step(name,fn){currentStep=name;await fn();report.steps.push({name,result:'passed',at:new Date().toISOString()});save();console.log('PASS '+name);}
async function group(name,fn){try{await fn();}catch(e){report.failures.push({group:name,step:currentStep,error:e.message,at:new Date().toISOString()});await currentPage?.screenshot({path:base+'evidence/failure-'+name+'.png',animations:'disabled'}).catch(()=>{});save();console.log('FAIL '+name+' / '+currentStep+' / '+e.message);}}
async function pageFor(viewport={width:1440,height:900},extra={}){
 const ctx=await browser.newContext({viewport,deviceScaleFactor:1,...extra}),p=await ctx.newPage();p.setDefaultTimeout(7000);
 p.on('pageerror',e=>{report.console.push(e.message);});await p.goto(url);await p.evaluate(()=>document.fonts.ready);currentPage=p;return [p,ctx];
}
async function snap(p,name,root='#app'){
 await p.screenshot({path:base+'evidence/'+name+'.png',animations:'disabled'});
 const audit=await p.evaluate(auditInterface,{root,minTextPx:12,targetPx:24});
 report.states.push({name,viewport:p.viewportSize(),audit});save();
}
async function personMenu(p,name){await p.getByRole('button',{name:'管理 '+name+' 的報名',exact:true}).click();}
async function classMenu(p){await p.locator('[data-action="class-menu"]:visible').click();}
async function choose(p,title){await p.getByRole('button',{name:new RegExp(title)}).first().click();}
async function add(p,name,phone='',note=''){
 await p.locator('#add-registration').click();await p.getByLabel('學員姓名',{exact:true}).fill(name);
 if(phone)await p.getByLabel('聯絡電話',{exact:false}).fill(phone);
 if(note)await p.getByLabel('備註',{exact:false}).fill(note);
 await p.locator('#submit-form').click();
}
const longName='歐陽雨晴・雙手創作小組';
const longNote='希望練習長形花器，口沿保留不規則的手捏痕跡。\n同行朋友第一次接觸陶土，請安排鄰座；完成後想試霧面白釉與深綠釉的交界。';
let downloadedBackup='';
await group('desktop',async()=>{
 const [p,ctx]=await pageFor();
 await step('Desktop initial class, six enrolled and two waiting',async()=>{
  assert.equal(await p.locator('#enrolled-roster tbody tr').count(),6);assert.equal(await p.locator('#waiting-roster tbody tr').count(),2);
  await snap(p,'verified-desktop-first');
  report.measureDesktop=await p.evaluate(measureWorkspace,{workspace:'#enrolled-roster',records:'tbody tr',text:'.cell-name'});
  report.measureWaiting=await p.evaluate(measureWorkspace,{workspace:'#waiting-roster',records:'tbody tr',text:'#wait-heading'});
  const cd=await ctx.newCDPSession(p);await cd.send('DOM.enable');await cd.send('CSS.enable');
  const doc=await cd.send('DOM.getDocument'),node=await cd.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'.cell-name'});
  report.renderedFonts=await cd.send('CSS.getPlatformFontsForNode',{nodeId:node.nodeId});
 });
 await step('Register a long-named student with substantial notes; survives reload',async()=>{
  await choose(p,'拉坯初體驗');await p.locator('#add-registration').click();await p.getByLabel('學員姓名',{exact:true}).fill(longName);
  await p.getByLabel('聯絡電話',{exact:false}).fill('0918604823');await p.getByLabel('備註',{exact:false}).fill(longNote);
  await snap(p,'verified-desktop-registration','#modal');await p.getByRole('button',{name:'確認報名',exact:true}).click();
  await p.reload();assert.equal(await p.locator('#enrolled-roster tbody tr').count(),5);assert((await p.locator('#enrolled-roster').innerText()).includes(longNote));
  await snap(p,'verified-desktop-long-content');
 });
 await step('Cancel and Undo restore the same student and notes',async()=>{
  await personMenu(p,longName);await p.getByRole('menuitem',{name:'取消報名',exact:true}).click();
  assert.equal(await p.locator('#enrolled-roster tbody tr').count(),4);
  await p.getByRole('button',{name:'撤銷',exact:true}).click();
  assert.equal(await p.locator('#enrolled-roster tbody tr').count(),5);assert((await p.locator('#enrolled-roster').innerText()).includes(longNote));
 });
 await step('Full class puts a new student third in the waiting order',async()=>{
  await p.locator('[data-action="select-class"][data-id="c1"]').click();await add(p,'戴若庭','0918306724','可候補週末上午');
  const rows=await p.locator('#waiting-roster .cell-name').allTextContents();assert.deepEqual(rows,['王子涵','周以寧','戴若庭']);
 });
 await step('Cancellation exposes first-waiter promotion; Undo restores queue order',async()=>{
  await personMenu(p,'林婉晴');await p.getByRole('menuitem',{name:'取消報名',exact:true}).click();
  assert.equal(await p.locator('#enrolled-roster tbody tr').count(),5);assert.equal(await p.getByRole('button',{name:'遞補正取',exact:true}).count(),1);
  await snap(p,'verified-desktop-cancel-promote');await p.getByRole('button',{name:'遞補正取',exact:true}).click();
  assert((await p.locator('#enrolled-roster').innerText()).includes('王子涵'));assert.equal(await p.locator('#waiting-roster tbody tr').count(),2);
  await p.getByRole('button',{name:'撤銷',exact:true}).click();assert.deepEqual(await p.locator('#waiting-roster .cell-name').allTextContents(),['王子涵','周以寧','戴若庭']);
  await p.getByRole('button',{name:'遞補正取',exact:true}).click();
 });
 await step('Cancel a waiting student and recover; restore canceled enrollment into full queue',async()=>{
  await personMenu(p,'周以寧');await p.getByRole('menuitem',{name:'取消候補',exact:true}).click();assert.equal(await p.locator('#waiting-roster tbody tr').count(),1);
  await p.getByRole('button',{name:'撤銷',exact:true}).click();
  await p.locator('.cancelled-section summary').click();await p.getByRole('button',{name:'恢復報名',exact:true}).click();
  assert.deepEqual(await p.locator('#waiting-roster .cell-name').allTextContents(),['周以寧','戴若庭','林婉晴']);
 });
 await step('Edit student and export real CSV with status, phone and multiline notes',async()=>{
  await personMenu(p,'王子涵');await p.getByRole('menuitem',{name:'編輯報名',exact:true}).click();
  await p.getByLabel('備註',{exact:false}).fill('已電話確認遞補。\n想做「日用杯」，與朋友同行。');await p.getByRole('button',{name:'儲存修改',exact:true}).click();
  await classMenu(p);const dl=p.waitForEvent('download');await p.getByRole('menuitem',{name:'匯出本堂名單',exact:true}).click();const file=await dl;
  const path=base+'evidence/downloads/class-roster.csv';await file.saveAs(path);report.csvDownload={suggestedFilename:file.suggestedFilename(),path};
  const csv=fs.readFileSync(path,'utf8');assert(csv.includes('候補順位'));assert(csv.includes('已電話確認遞補。\n想做「日用杯」，與朋友同行。'));assert(csv.includes('林婉晴'));
 });
 await step('Search, filter, no-results recovery and month navigation',async()=>{
  await p.getByLabel('課程篩選',{exact:true}).selectOption('waiting');assert.equal(await p.locator('.course-item').count(),1);
  await p.getByLabel('搜尋課程或學員',{exact:true}).fill('王子涵');assert.equal(await p.locator('.course-item').count(),1);
  await p.getByLabel('搜尋課程或學員',{exact:true}).fill('不存在的學員');assert.equal(await p.locator('.course-item').count(),0);
  await snap(p,'verified-filtered-empty');await p.getByRole('button',{name:'清除篩選',exact:true}).click();assert.equal(await p.locator('.course-item').count(),6);
  await p.getByRole('button',{name:'下個月',exact:true}).click();assert.equal(await p.locator('.course-item').count(),0);
  await p.getByRole('button',{name:'上個月',exact:true}).click();assert.equal(await p.locator('.course-item').count(),6);
  await choose(p,'拉坯初體驗');await choose(p,'釉色實驗室');await p.goBack();assert.equal(await p.locator('#detail-title').innerText(),'拉坯初體驗');
  await p.goForward();assert.equal(await p.locator('#detail-title').innerText(),'釉色實驗室');
 });
 await step('Export complete backup through visible menu',async()=>{
  await p.getByRole('button',{name:'資料管理',exact:true}).click();const promise=p.waitForEvent('download');await p.getByRole('menuitem',{name:'下載資料備份',exact:true}).click();
  const file=await promise;downloadedBackup=base+'evidence/downloads/all-data.json';await file.saveAs(downloadedBackup);
  const out=JSON.parse(fs.readFileSync(downloadedBackup,'utf8'));assert.equal(out.classes.length,6);report.backupDownload={suggestedFilename:file.suggestedFilename(),path:downloadedBackup};
 });
 const title='週末陶土實驗｜雙手捏塑的長形花器與日常餐具小班';
 await step('Create a long-title course, validation and empty roster',async()=>{
  await p.getByRole('button',{name:'新增課程',exact:true}).click();await p.getByLabel('課程名稱',{exact:true}).fill(title);await p.getByLabel('日期',{exact:true}).fill('2026-12-20');
  await p.getByLabel('開始時間',{exact:true}).fill('14:00');await p.getByLabel('結束時間',{exact:true}).fill('13:00');await p.getByLabel('名額',{exact:true}).fill('1');
  await p.getByLabel('課程備註',{exact:false}).fill(longNote);
  await p.getByRole('button',{name:'建立課程',exact:true}).click();assert.equal(await p.locator('#modal[open]').count(),1);assert((await p.locator('#form-error').innerText()).includes('結束時間'));
  await p.getByLabel('結束時間',{exact:true}).fill('16:30');await p.getByRole('button',{name:'建立課程',exact:true}).click();
  assert.equal(await p.locator('#detail-title').innerText(),title);assert((await p.locator('#enrolled-roster').innerText()).includes('尚無報名'));
  await add(p,'江明澈');await add(p,'溫祐安');assert.equal(await p.locator('#enrolled-roster tbody tr').count(),1);assert.equal(await p.locator('#waiting-roster tbody tr').count(),1);
  await p.reload();assert.equal(await p.locator('#detail-title').innerText(),title);await snap(p,'verified-created-course');
 });
 await step('Delete course and Undo restore class plus both statuses',async()=>{
  await classMenu(p);await p.getByRole('menuitem',{name:'刪除課程',exact:true}).click();await p.getByRole('button',{name:'刪除課程',exact:true}).click();
  assert.equal(await p.locator('.course-item').count(),6);await p.getByRole('button',{name:'撤銷',exact:true}).click();assert.equal(await p.locator('.course-item').count(),7);
  assert.equal(await p.locator('#enrolled-roster tbody tr').count(),1);assert.equal(await p.locator('#waiting-roster tbody tr').count(),1);
 });
 await step('Class capacity cannot remove existing enrolled places',async()=>{
  await p.locator('[data-action="select-class"][data-id="c1"]').click();await classMenu(p);await p.getByRole('menuitem',{name:'編輯課程',exact:true}).click();
  await p.getByLabel('名額',{exact:true}).fill('5');await p.getByRole('button',{name:'儲存修改',exact:true}).click();assert((await p.locator('#form-error').innerText()).includes('目前已有 6 位正取'));
  await p.getByLabel('名額',{exact:true}).fill('6');await p.getByRole('button',{name:'儲存修改',exact:true}).click();
 });
 await step('Clear, Undo, import actual backup and Undo',async()=>{
  await p.getByRole('button',{name:'資料管理',exact:true}).click();await p.getByRole('menuitem',{name:'清空示範資料',exact:true}).click();await p.getByRole('button',{name:'確認清空',exact:true}).click();
  assert.equal(await p.locator('.course-item').count(),0);await snap(p,'verified-empty');await p.getByRole('button',{name:'撤銷',exact:true}).click();assert.equal(await p.locator('.course-item').count(),7);
  await p.getByRole('button',{name:'資料管理',exact:true}).click();const chooserPromise=p.waitForEvent('filechooser');await p.getByRole('menuitem',{name:'匯入課程資料',exact:true}).click();
  const chooser=await chooserPromise;await chooser.setFiles(downloadedBackup);await p.getByRole('button',{name:'取代並匯入',exact:true}).click();assert.equal(await p.locator('.course-item').count(),6);
  await p.getByRole('button',{name:'撤銷',exact:true}).click();assert.equal(await p.locator('.course-item').count(),7);
 });
 await step('Keyboard focus, retained draft and composition Enter protection',async()=>{
  await choose(p,'拉坯初體驗');await p.locator('#add-registration').focus();await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(()=>document.activeElement.name),'name');await p.getByLabel('學員姓名',{exact:true}).fill('許依然');
  await p.keyboard.press('Escape');assert.equal(await p.locator('#modal[open]').count(),0);await p.waitForFunction(()=>document.activeElement.id==='add-registration');assert.equal(await p.evaluate(()=>document.activeElement.id),'add-registration');
  await p.getByRole('button',{name:'繼續報名',exact:true}).click();assert.equal(await p.getByLabel('學員姓名',{exact:true}).inputValue(),'許依然');
  await p.getByLabel('學員姓名',{exact:true}).evaluate(el=>el.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true,data:'然'})));
  await p.keyboard.press('Enter');assert.equal(await p.locator('#modal[open]').count(),1);
  await p.getByLabel('學員姓名',{exact:true}).evaluate(el=>el.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:'然'})));
  await p.getByRole('button',{name:'確認報名',exact:true}).click();assert((await p.locator('#enrolled-roster').innerText()).includes('許依然'));
 });
 await ctx.close();
});
await group('mobile',async()=>{
 const [p,ctx]=await pageFor({width:390,height:844},{isMobile:true,hasTouch:true});
 await step('Mobile first frame and direct waiting-list access',async()=>{
  assert.equal(await p.locator('#detail-pane').isVisible(),false);await snap(p,'verified-mobile-first');
  report.measureMobileList=await p.evaluate(measureWorkspace,{workspace:'#course-list',records:'.course-item',text:'.course-title'});
  await p.locator('.course-item').first().click();await snap(p,'verified-mobile-detail');
  await p.getByRole('button',{name:'查看候補 2 位',exact:true}).click();assert(await p.locator('#wait-heading').isVisible());await snap(p,'verified-mobile-waiting');
  await personMenu(p,'周以寧');await snap(p,'verified-mobile-menu');await p.keyboard.press('Escape');
 });
 await step('Mobile registration, short viewport footer and preserved search return',async()=>{
  await p.getByRole('button',{name:'課程',exact:true}).click();await p.getByLabel('搜尋課程或學員',{exact:true}).fill('拉坯');await p.locator('.course-item').click();
  await p.getByRole('button',{name:'新增報名',exact:true}).click();await p.getByLabel('學員姓名',{exact:true}).fill('鄒心嵐');
  await p.getByLabel('聯絡電話',{exact:false}).fill('0930124736');await p.getByLabel('備註',{exact:false}).fill('希望做一只日常喝茶的小杯。');
  await snap(p,'verified-mobile-registration','#modal');
  await p.setViewportSize({width:360,height:480});await snap(p,'verified-short-registration','#modal');
  const hit=await p.locator('#submit-form').evaluate(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});assert(hit);
  await p.getByRole('button',{name:'確認報名',exact:true}).click();await p.setViewportSize({width:390,height:844});await p.reload();assert((await p.locator('#enrolled-roster').innerText()).includes('鄒心嵐'));
  await p.getByRole('button',{name:'課程',exact:true}).click();assert.equal(await p.getByLabel('搜尋課程或學員',{exact:true}).inputValue(),'拉坯');assert.equal(await p.locator('.course-item').count(),1);
 });
 await ctx.close();
});
await group('storage-failure',async()=>{
 const [p,ctx]=await pageFor({width:360,height:640},{isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 await step('First actual save failure retains draft and never claims saved',async()=>{
  await choose(p,'拉坯初體驗');await p.getByRole('button',{name:'新增報名',exact:true}).click();await p.getByLabel('學員姓名',{exact:true}).fill('何品安');await p.getByLabel('備註',{exact:false}).fill('下週會帶自己的工作圍裙。');
  await p.evaluate(()=>{window.nativeSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Test write failure','QuotaExceededError');};});
  await p.getByRole('button',{name:'確認報名',exact:true}).click();assert.equal(await p.locator('#modal[open]').count(),1);assert.equal(await p.getByLabel('學員姓名',{exact:true}).inputValue(),'何品安');
  assert((await p.locator('#form-error').innerText()).includes('尚未儲存'));assert.equal(await p.locator('#feedback').isVisible(),false);await snap(p,'verified-storage-error','#modal');
  assert(await p.locator('#submit-form').evaluate(el=>{const r=el.getBoundingClientRect();return r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));
  await p.evaluate(()=>Storage.prototype.setItem=window.nativeSetItem);await p.getByRole('button',{name:'確認報名',exact:true}).click();await p.reload();
  assert((await p.locator('#enrolled-roster').innerText()).includes('何品安'));assert.equal(await p.locator('#enrolled-roster tbody tr').count(),5);
 });
 await ctx.close();
});
await group('reflow',async()=>{
 const [p,ctx]=await pageFor({width:320,height:640},{isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 await step('320px reflow preserves class identity, time, places and wait count',async()=>{
  await snap(p,'verified-320-list');assert.equal(await p.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),0);
  await p.locator('.course-item').first().click();await snap(p,'verified-320-detail');assert.equal(await p.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),0);
 });
 await step('200 percent text remains usable in list, detail and form',async()=>{
  await p.getByRole('button',{name:'課程',exact:true}).click();await p.setViewportSize({width:390,height:844});await p.evaluate(()=>document.documentElement.style.fontSize='32px');
  await p.getByLabel('課程篩選',{exact:true}).selectOption('waiting');await snap(p,'verified-text-200-list');const dates=await p.locator('.course-item').first().evaluate(el=>{const d=el.querySelector('.course-date').getBoundingClientRect(),n=el.querySelector('.course-copy').getBoundingClientRect();return d.right<=n.left;});assert(dates);assert.equal(await p.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),0);
  await p.locator('.course-item').first().click();await snap(p,'verified-text-200-detail');assert.equal(await p.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),0);
  await p.getByRole('button',{name:'新增報名',exact:true}).click();await p.getByLabel('學員姓名',{exact:true}).fill('謝宛庭');await snap(p,'verified-text-200-form','#modal');
  assert(await p.locator('#submit-form').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;}));await p.getByRole('button',{name:'加入候補',exact:true}).click();
 });
 await ctx.close();
});
await group('offline-file',async()=>{
 const [p,ctx]=await pageFor({width:1280,height:720},{reducedMotion:'reduce'});
 await step('Exact local-file delivery works offline, saves and reloads',async()=>{
  await ctx.setOffline(true);await p.goto('file://'+base+'app/index.html?month=2026-12');
  await choose(p,'拉坯初體驗');await add(p,'卓詠恩','0924061738','離線新增');await p.reload();assert((await p.locator('#enrolled-roster').innerText()).includes('卓詠恩'));
  await snap(p,'verified-offline-file');
 });
 await ctx.close();
});
report.finished=new Date().toISOString();save();await browser.close();
console.log(JSON.stringify({passed:report.steps.length,failures:report.failures,console:report.console,audits:report.states.map(s=>({name:s.name,findings:s.audit.findings.length,manual:s.audit.manual.length})),renderedFonts:report.renderedFonts}));
process.exit(report.failures.length||report.console.length?1:0);
