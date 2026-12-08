import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const [base,out,skill,productOnly,widthOnly] = process.argv.slice(2);
const requireProject=createRequire(resolve('package.json'));
const {chromium}=requireProject('playwright');
const axeModule=requireProject('@axe-core/playwright');
const AxeBuilder=axeModule.default??axeModule.AxeBuilder;
const {auditInterface}=await import(pathToFileURL(resolve(skill,'scripts/audit-interface.mjs')));
const {enlargeText,observeEnlargedText}=await import(pathToFileURL(resolve(skill,'scripts/text-enlargement.mjs')));
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
const reports=[];
const save=(name,value)=>writeFile(resolve(out,name+'.json'),JSON.stringify(value,null,2)+'\n');
const settle=page=>page.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});
async function audit(page,name,root='body'){
 const custom=await page.evaluate(auditInterface,{root});
 const axe=await new AxeBuilder({page}).include(root).analyze();
 const result={custom,axe:{testEngine:axe.testEngine,violations:axe.violations,incomplete:axe.incomplete,passes:axe.passes.map(p=>p.id)}};
 await save(name+'-audit',result);
 return {custom:custom.findings,axe:axe.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)})),manual:custom.manual??[]};
}
async function shot(page,name){await settle(page);await page.screenshot({path:resolve(out,name+'.png'),fullPage:false});}
async function beginWriteFailure(page){
 await page.evaluate(()=>{
  const original=Storage.prototype.setItem;
  window.__restoreMaterialWrites=()=>{Storage.prototype.setItem=original;delete window.__restoreMaterialWrites;};
  Storage.prototype.setItem=function(){throw new DOMException('Fixture storage failure','QuotaExceededError');};
 });
}
async function recoverWrites(page){await page.evaluate(()=>window.__restoreMaterialWrites());}
function check(list,name,value){assert.ok(value,name);list.push({name,passed:true});}
const notes={"pottery":"想為每天一起喝茶的家人做一只舒服的杯子，杯口不要太厚。\n希望保留手捏時自然的起伏，也想知道透明釉和奶白釉的差別。第二次回來時，這整段文字和換行都要保留。","clinic":"孩子第一次來看牙，媽媽會陪同。請先以日文稱呼「ひなた」，再說明今天的流程。\n下午還有學校活動，若候診時間延長，請先聯絡家長。這份交接內容包含完整姓名與兩段備註，改期後也要保留。","ledger":"這筆包含一月份工作坊與器物訂單，入帳金額已和原訂單逐項核對。\n請把退款另外保留，並將付款附言交給下一班同事確認歸屬。完整備註和換行要留在同一筆交易，重新開啟時能直接繼續。"};
for(const viewport of [{width:1440,height:1000},{width:390,height:640}].filter(v=>!widthOnly||String(v.width)===widthOnly)){
 for(const product of ['pottery','clinic','ledger'].filter(p=>!productOnly||p===productOnly)){
  const longNote=notes[product];
  const label=product+'-'+viewport.width;
  const context=await browser.newContext({viewport});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const report={product,viewport,checks:[],audits:[]};
  try{
   await page.goto(base+'/'+product+'/',{waitUntil:'load'});await settle(page);
   if(product==='pottery')await page.locator('.pottery-hero img').evaluate(img=>img.decode());
   await shot(page,label+'-first');
   report.audits.push(await audit(page,label+'-first'));
   if(viewport.width===1440){
    await page.goto(base+'/'+product+'/?composition=stack',{waitUntil:'load'});await shot(page,label+'-alternate');
    await page.goto(base+'/'+product+'/',{waitUntil:'load'});await settle(page);
   }
   if(product==='pottery'){
    await page.locator('[data-course="wheel"]').click();await page.locator('#slot').selectOption('2027-01-24 14:00');
    await page.locator('#name').fill('林禾');await page.locator('#note').fill(longNote);
    await page.getByRole('button',{name:'儲存報名草稿',exact:true}).click();
    check(report.checks,'saved status follows storage',(await page.locator('#draft-status').textContent()).includes('草稿已儲存'));
    await page.reload();check(report.checks,'full authored draft survives reload',await page.locator('#note').inputValue()===longNote);
    check(report.checks,'selected course and time survive reload',(await page.locator('#course').inputValue())==='wheel'&&(await page.locator('#slot').inputValue())==='2027-01-24 14:00');
    await page.locator('[data-course="glaze"]').click();check(report.checks,'second course preserves authored content',await page.locator('#note').inputValue()===longNote);
    await beginWriteFailure(page);await page.getByRole('button',{name:'儲存報名草稿',exact:true}).click();
    check(report.checks,'real failed write retains input and exposes recovery',(await page.locator('#draft-status').textContent()).includes('無法儲存')&&(await page.locator('#note').inputValue())===longNote);
    await shot(page,label+'-write-failure');await recoverWrites(page);
    await page.getByRole('button',{name:'儲存報名草稿',exact:true}).click();await page.reload();
    check(report.checks,'second content saved by same materials',(await page.locator('#course').inputValue())==='glaze');
    await page.locator('#name').focus();await page.keyboard.press('Tab');
    check(report.checks,'native keyboard reaches note',await page.evaluate(()=>document.activeElement.id)==='note');
    await page.locator('#draft-form').scrollIntoViewIfNeeded();await shot(page,label+'-active');report.audits.push(await audit(page,label+'-active'));
   }
   if(product==='clinic'){
    await page.locator('#doctor-filter').selectOption('chen');
    check(report.checks,'native doctor filter selects Chen',await page.locator('#appointments [data-id]').count()===3&&(await page.locator('#appointments').textContent()).includes('陳品妤醫師')&&!(await page.locator('#appointments').textContent()).includes('許以安醫師'));
    await page.locator('#doctor-filter').selectOption('hsu');
    check(report.checks,'native doctor filter selects Hsu',await page.locator('#appointments [data-id]').count()===3&&(await page.locator('#appointments').textContent()).includes('許以安醫師')&&!(await page.locator('#appointments').textContent()).includes('陳品妤醫師'));
    await page.locator('#doctor-filter').selectOption('');
    check(report.checks,'native doctor filter restores all records',await page.locator('#appointments [data-id]').count()===6);
    await page.getByRole('button',{name:'新增預約',exact:true}).click();
    await page.locator('#patient').fill('林沐晴・やまもとひなた');await page.locator('#booking-doctor').selectOption('chen');
    await page.locator('#booking-time').selectOption('10:00');await page.locator('#phone').fill('0900-000-234');
    await page.locator('#booking-note').fill(longNote);
    await beginWriteFailure(page);await page.getByRole('button',{name:'儲存預約',exact:true}).click();
    check(report.checks,'failed save retains native dialog and text',await page.locator('#booking-dialog').evaluate(d=>d.open)&&(await page.locator('#booking-note').inputValue())===longNote&&(await page.locator('#booking-error').textContent()).includes('無法儲存'));
    await shot(page,label+'-write-failure');await recoverWrites(page);
    await page.getByRole('button',{name:'儲存預約',exact:true}).click();await page.reload();
    let row=page.locator('[data-id="b7"]');check(report.checks,'new booking survives reload',(await row.textContent()).includes('林沐晴'));
    await row.click();check(report.checks,'full original note survives reload',(await page.locator('#booking-note').inputValue())===longNote);
    await page.locator('#booking-time').selectOption('11:30');await page.getByRole('button',{name:'儲存預約',exact:true}).click();
    await page.reload();check(report.checks,'reschedule uses the same record',(await page.locator('[data-id="b7"]').textContent()).includes('11:30'));
    await page.locator('[data-id="b2"]').click();await page.locator('#booking-note').fill('這是第二筆未完成備註。'+longNote);
    await page.getByRole('button',{name:'關閉',exact:true}).click();await page.reload();await page.locator('[data-id="b2"]').click();
    check(report.checks,'neighboring unfinished record survives close and reload',(await page.locator('#booking-note').inputValue())==='這是第二筆未完成備註。'+longNote);
    await page.locator('#patient').focus();await page.keyboard.press('Tab');check(report.checks,'native keyboard moves to doctor',await page.evaluate(()=>document.activeElement.id)==='booking-doctor');
    await shot(page,label+'-active');report.audits.push(await audit(page,label+'-active','#booking-dialog'));
   }
   if(product==='ledger'){
    await page.locator('[data-id="r2"]').click();const originalReason=await page.locator('#detail-reason').textContent();await page.locator('#note').fill(longNote);
    await beginWriteFailure(page);await page.getByRole('button',{name:'確認這筆',exact:true}).click();
    check(report.checks,'failed confirmation remains pending',(await page.locator('#detail-message').textContent()).includes('無法儲存')&&(await page.locator('#note').inputValue())===longNote);
    await shot(page,label+'-write-failure');await recoverWrites(page);await page.getByRole('button',{name:'確認這筆',exact:true}).click();
    check(report.checks,'confirmation advances to next pending item',await page.locator('[data-id="r2"]').count()===0&&(await page.locator('#receipt').textContent()).includes('拾光器物'));
    await page.getByRole('button',{name:'撤回',exact:true}).click();
    check(report.checks,'undo restores original transaction',await page.locator('[data-id="r2"]').count()===1&&(await page.locator('#detail-title').textContent())==='拾光器物');
    check(report.checks,'undo preserves complete original reason',(await page.locator('#detail-reason').textContent())===originalReason);
    await page.getByRole('button',{name:'確認這筆',exact:true}).click();await page.reload();await page.locator('#status-filter').selectOption('all');
    await page.locator('[data-id="r2"]').click();check(report.checks,'confirmed state and full note survive reload',(await page.locator('#confirm').isDisabled())&&(await page.locator('#note').inputValue())===longNote);
    await page.locator('[data-id="r7"]').click();check(report.checks,'second long record uses same detail material',(await page.locator('#detail-title').textContent()).includes('南向印刷'));
    await page.locator('#note').fill('第二筆交接：'+longNote);await page.getByRole('button',{name:'儲存備註',exact:true}).click();await page.reload();
    await page.locator('[data-id="r7"]').click();check(report.checks,'second record content survives reload',(await page.locator('#note').inputValue())==='第二筆交接：'+longNote);
    await shot(page,label+'-active');report.audits.push(await audit(page,label+'-active'));
   }
   const root=product==='clinic'?'#booking-dialog':'body';
   const input=product==='clinic'?'#booking-note':'#note';
   const enlargements=[];
   for(const includeRoot of [true,false]){
    const measured=await page.evaluate(enlargeText,{factor:2,includeRoot});
    await page.locator(input).blur();await page.locator(input).focus();await page.keyboard.press('End');
    const readGeometry=()=>{const r=document.activeElement.getBoundingClientRect();return {width:innerWidth,height:innerHeight,scroll:document.documentElement.scrollWidth,focus:{id:document.activeElement.id,left:r.left,right:r.right,top:r.top,bottom:r.bottom}};};
    const focusGeometry=await page.evaluate(readGeometry), inputBefore=await page.locator(input).inputValue();
    let wheel=null;
    if(focusGeometry.focus.top<0||focusGeometry.focus.bottom>focusGeometry.height){
     const delta=focusGeometry.focus.top<0?focusGeometry.focus.top-24:focusGeometry.focus.bottom-focusGeometry.height+24;
     wheel={x:4,y:focusGeometry.height/2,deltaY:delta};
     await page.mouse.move(wheel.x,wheel.y);await page.mouse.wheel(0,delta);await settle(page);
    }
    await page.keyboard.press('End');await page.keyboard.insertText('＊');await page.keyboard.press('Backspace');
    const inputAfter=await page.locator(input).inputValue();
    const observed=await page.evaluate(observeEnlargedText,'after-native-wheel-and-edit');
    const geometry=await page.evaluate(readGeometry);
    enlargements.push({includeRoot,measured,focusGeometry,wheel,inputBefore,inputAfter,observed,geometry});
    await shot(page,label+(includeRoot?'-large-root':'-large-descendants'));
    report.audits.push(await audit(page,label+(includeRoot?'-large-root':'-large-descendants'),root));
    await page.evaluate(()=>window.__puiTextEnlargement.restore());
   }
   await save(label+'-enlargement',enlargements);
   check(report.checks,'both enlargement modes keep page within viewport',enlargements.every(e=>e.geometry.scroll<=e.geometry.width+1));
   check(report.checks,'enlarged native note remains fully reachable',enlargements.every(e=>e.geometry.focus.id===input.slice(1)&&e.geometry.focus.left>=0&&e.geometry.focus.right<=e.geometry.width+1&&e.geometry.focus.top>=0&&e.geometry.focus.bottom<=e.geometry.height+1));
   check(report.checks,'native scroll and edit preserve full note and text geometry',enlargements.every(e=>e.inputBefore===e.inputAfter&&e.observed.complete));
   check(report.checks,'requested text enlargement was observed',enlargements.every(e=>e.measured.fontMismatchCount===0&&e.measured.numericLineHeightMismatchCount===0));
   await page.emulateMedia({reducedMotion:'reduce'});
   const activeAnimations=await page.evaluate(async()=>{const {animateArrival}=await import('./brand/production.mjs');animateArrival(document.querySelector('main'));return document.getAnimations().filter(a=>a.playState==='running').length;});
   check(report.checks,'reduced motion keeps committed UI without animation',activeAnimations===0);
   check(report.checks,'no runtime errors',errors.length===0);
   report.runtimeErrors=errors;report.passed=true;
  }catch(error){report.passed=false;report.error={message:error.message,stack:error.stack};report.runtimeErrors=errors;await shot(page,label+'-failure').catch(()=>{});}
  reports.push(report);await save(label+'-result',report);console.log(label+': '+(report.passed?'interaction passed':'FAILED '+report.error.message));
  await context.close();
 }
}
await browser.close();
const auditFindings=reports.flatMap(r=>r.audits.flatMap(a=>[...a.custom,...a.axe]));
const summary={products:reports.map(r=>({product:r.product,viewport:r.viewport,passed:r.passed,error:r.error,checks:r.checks.length})),interactionPassed:reports.every(r=>r.passed),auditFindings};
await save('summary',summary);console.log(JSON.stringify(summary,null,2));
process.exitCode=summary.interactionPassed&&auditFindings.length===0?0:2;
