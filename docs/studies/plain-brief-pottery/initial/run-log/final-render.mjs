import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {auditInterface} from '../run-input/skill/scripts/audit-interface.mjs';
import {measureWorkspace} from '../run-input/skill/scripts/measure-workspace.mjs';
const base=new URL('../',import.meta.url).pathname,url='http://127.0.0.1:5840/studies/plain-brief-pottery/initial/app/?month=2026-12';
const report={at:new Date().toISOString(),states:[],console:[]},b=await chromium.launch();
async function shot(p,name,root='#app'){await p.screenshot({path:base+'evidence/'+name+'.png',animations:'disabled'});const audit=await p.evaluate(auditInterface,{root,minTextPx:12,targetPx:24});report.states.push({name,viewport:p.viewportSize(),audit});assert.equal(audit.findings.length,0);}
try{
const ctx=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}),p=await ctx.newPage();p.on('pageerror',e=>report.console.push(e.message));await p.goto(url);
await shot(p,'final-desktop');report.desktopEnrolled=await p.evaluate(measureWorkspace,{workspace:'#enrolled-roster',records:'tbody tr',text:'.cell-name'});report.desktopWaiting=await p.evaluate(measureWorkspace,{workspace:'#waiting-roster',records:'tbody tr',text:'#wait-heading'});
await p.getByRole('button',{name:'新增報名',exact:true}).click();await p.getByLabel('學員姓名',{exact:true}).fill('郭予芯');await p.getByLabel('聯絡電話',{exact:false}).fill('0912734680');await shot(p,'final-desktop-registration','#modal');
await p.keyboard.press('Escape');await p.getByRole('button',{name:'管理 林婉晴 的報名',exact:true}).click();await p.getByRole('menuitem',{name:'取消報名',exact:true}).click();await p.evaluate(()=>scrollTo(0,0));await shot(p,'final-desktop-cancellation');
const mc=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),m=await mc.newPage();m.on('pageerror',e=>report.console.push(e.message));await m.goto(url);
await shot(m,'final-mobile');report.mobileList=await m.evaluate(measureWorkspace,{workspace:'#course-list',records:'.course-item',text:'.course-title'});
await m.locator('.course-item').first().click();await shot(m,'final-mobile-detail');
await m.getByRole('button',{name:'新增報名',exact:true}).click();await m.getByLabel('學員姓名',{exact:true}).fill('郭予芯');await m.getByLabel('聯絡電話',{exact:false}).fill('0912734680');await shot(m,'final-mobile-registration','#modal');await m.keyboard.press('Escape');
await m.getByRole('button',{name:'課程',exact:true}).click();await m.getByRole('button',{name:'新增課程',exact:true}).click();await m.getByLabel('課程名稱',{exact:true}).fill('週末手作練習・花器與茶杯');await m.getByLabel('開始時間',{exact:true}).fill('14:00');await m.getByLabel('結束時間',{exact:true}).fill('16:00');
await shot(m,'final-mobile-class','#modal');report.timeFieldWidths=await m.locator('[type=time]').evaluateAll(es=>es.map(e=>e.clientWidth));assert(report.timeFieldWidths.every(w=>w>=130));
await m.getByRole('button',{name:'建立課程',exact:true}).click();assert.equal(await m.locator('#detail-title').innerText(),'週末手作練習・花器與茶杯');
await m.goto(url);await m.locator('.course-item').first().click();await m.evaluate(()=>document.documentElement.style.fontSize='32px');await shot(m,'final-mobile-200-detail');
const rank=await m.locator('.cell-number').first().evaluate(el=>({width:el.clientWidth,text:el.innerText,font:parseFloat(getComputedStyle(el).fontSize),line:parseFloat(getComputedStyle(el).lineHeight),height:el.getBoundingClientRect().height}));report.enlargedRank=rank;assert(rank.width>=50);
await m.getByRole('button',{name:'新增課程',exact:true}).click();await m.getByLabel('課程名稱',{exact:true}).fill('文字放大的陶藝課');await m.getByLabel('開始時間',{exact:true}).fill('14:00');await m.getByLabel('結束時間',{exact:true}).fill('16:00');await shot(m,'final-mobile-200-class','#modal');report.enlargedTimeWidths=await m.locator('[type=time]').evaluateAll(es=>es.map(e=>e.clientWidth));assert(report.enlargedTimeWidths.every(w=>w>=260));
report.outcome='passed';
}finally{await b.close();fs.writeFileSync(base+'run-log/final-render-verification.json',JSON.stringify(report,null,2));}
console.log(JSON.stringify({outcome:report.outcome,states:report.states.map(s=>({name:s.name,findings:s.audit.findings.length,manual:s.audit.manual.length})),timeFieldWidths:report.timeFieldWidths,enlargedTimeWidths:report.enlargedTimeWidths,console:report.console}));
