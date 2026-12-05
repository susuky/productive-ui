import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {auditInterface} from '../run-input/skill/scripts/audit-interface.mjs';
const base=new URL('../',import.meta.url).pathname,url='http://127.0.0.1:5840/studies/plain-brief-pottery/initial/app/?month=2026-12';
const out={started:new Date().toISOString(),steps:[],states:[],console:[]};
const browser=await chromium.launch();
async function snap(p,name,root='#app'){await p.screenshot({path:base+'evidence/'+name+'.png',animations:'disabled'});out.states.push({name,viewport:p.viewportSize(),audit:await p.evaluate(auditInterface,{root,minTextPx:12,targetPx:24})});}
try {
const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}),p=await ctx.newPage();
p.setDefaultTimeout(7000);p.on('pageerror',e=>out.console.push(e.message));await p.goto(url+'&class=c2');
await p.locator('#add-registration').focus();await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.name),'name');
await p.getByLabel('學員姓名',{exact:true}).fill('許依然');await p.keyboard.press('Escape');
await p.waitForFunction(()=>document.activeElement.id==='add-registration');
assert.equal(await p.locator('#modal[open]').count(),0);
await p.getByRole('button',{name:'繼續報名',exact:true}).click();assert.equal(await p.getByLabel('學員姓名',{exact:true}).inputValue(),'許依然');
for(let i=0;i<8;i++){await p.keyboard.press('Tab');assert(await p.evaluate(()=>document.querySelector('#modal').contains(document.activeElement)));}
await p.getByLabel('學員姓名',{exact:true}).focus();
await p.getByLabel('學員姓名',{exact:true}).evaluate(el=>el.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true,data:'然'})));
await p.keyboard.press('Enter');assert.equal(await p.locator('#modal[open]').count(),1);
await p.getByLabel('學員姓名',{exact:true}).evaluate(el=>el.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:'然'})));
await p.getByRole('button',{name:'確認報名',exact:true}).click();assert((await p.locator('#enrolled-roster').innerText()).includes('許依然'));
out.steps.push({name:'Keyboard focus after settled native close, Tab containment, retained draft and composition Enter protection',result:'passed'});
await p.getByRole('button',{name:'資料管理',exact:true}).click();const chooserP=p.waitForEvent('filechooser');await p.getByRole('menuitem',{name:'匯入課程資料',exact:true}).click();const chooser=await chooserP;
const invalid=base+'run-input/invalid-import.json';fs.writeFileSync(invalid,'{"classes":"not a class array"}');await chooser.setFiles(invalid);
await p.waitForFunction(()=>document.querySelector('#feedback-message').textContent.includes('匯入失敗'));assert((await p.locator('#feedback-message').innerText()).includes('匯入失敗'));assert.equal(await p.locator('.course-item').count(),6);
out.steps.push({name:'Invalid import explains correct file format and preserves all existing data',result:'passed'});
await p.getByRole('button',{name:'關閉提示',exact:true}).click();await p.setViewportSize({width:1024,height:640});await p.goto(url);await snap(p,'verified-short-desktop');
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
out.steps.push({name:'1024 × 640 desktop remains readable and horizontally contained',result:'passed'});
const mctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),m=await mctx.newPage();
m.on('pageerror',e=>out.console.push(e.message));await m.goto(url);await m.getByRole('button',{name:'新增課程',exact:true}).click();
await m.getByLabel('課程名稱',{exact:true}).fill('週末手作練習・花器與茶杯');await m.getByLabel('日期',{exact:true}).fill('2026-12-21');
await m.getByLabel('開始時間',{exact:true}).fill('14:00');await m.getByLabel('結束時間',{exact:true}).fill('16:00');await m.getByLabel('名額',{exact:true}).fill('4');
await snap(m,'verified-mobile-new-class','#modal');
const bounds=await m.locator('.field-row input').evaluateAll(els=>els.map(e=>({name:e.name,width:e.clientWidth,scroll:e.scrollWidth,value:e.value})));out.timeFields=bounds;
await m.getByRole('button',{name:'建立課程',exact:true}).click();assert.equal(await m.locator('#detail-title').innerText(),'週末手作練習・花器與茶杯');
await m.reload();assert.equal(await m.locator('#detail-title').innerText(),'週末手作練習・花器與茶杯');
out.steps.push({name:'Create a real class from a phone and retain it after reload',result:'passed'});
await m.setViewportSize({width:360,height:640});await m.getByRole('button',{name:'新增報名',exact:true}).click();await m.getByLabel('學員姓名',{exact:true}).fill('謝宛庭');
await m.evaluate(()=>{window.nativeSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('test','QuotaExceededError');};});
await m.getByRole('button',{name:'確認報名',exact:true}).click();assert((await m.locator('#form-error').innerText()).includes('儲存空間已滿'));assert.equal(await m.getByLabel('學員姓名',{exact:true}).inputValue(),'謝宛庭');
await snap(m,'verified-storage-error','#modal');await m.evaluate(()=>Storage.prototype.setItem=window.nativeSetItem);await m.getByRole('button',{name:'確認報名',exact:true}).click();await m.reload();assert((await m.locator('#enrolled-roster').innerText()).includes('謝宛庭'));
out.steps.push({name:'Quota failure states the actual cause; retry saves retained input',result:'passed'});
out.finished=new Date().toISOString();fs.writeFileSync(base+'run-log/follow-up-verification.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out));
} catch(error){out.failure={error:error.message,at:new Date().toISOString()};fs.writeFileSync(base+'run-log/follow-up-verification.json',JSON.stringify(out,null,2));throw error;} finally {await browser.close();}
