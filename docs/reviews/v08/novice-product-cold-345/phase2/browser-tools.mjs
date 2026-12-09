import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {captureDesign} from './skill-342/scripts/capture-design.mjs';
import {measureWorkspace} from './skill-342/scripts/measure-workspace.mjs';
import {enlargeText,restoreText} from './skill-342/scripts/text-enlargement.mjs';
import {auditInterface} from './skill-342/scripts/audit-interface.mjs';
import {attachSourceDesign} from './skill-342/scripts/live-source.mjs';
const DOC='/home/nvidia/ping/productive-ui/docs/reviews/v08/novice-product-cold-345/phase2';
const EV='/home/nvidia/ping/productive-ui/evidence/v08/novice-product-cold-345/phase2';
const PRIV='/home/nvidia/ping/productive-ui/.artifacts/novice-product-cold-345/phase2';
const chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const write=(name,value)=>fs.writeFileSync(EV+'/'+name,JSON.stringify(value,null,2));
const observations=[];
async function snap(p,name){await p.screenshot({path:EV+'/'+name+'.png',fullPage:true});const value=await p.evaluate(()=>({text:document.body.innerText,width:innerWidth,root:getComputedStyle(document.documentElement).fontSize,controls:[...document.querySelectorAll('input,textarea,select,button')].map(e=>({id:e.id,text:e.innerText,value:e.value,font:getComputedStyle(e).fontSize,lineHeight:getComputedStyle(e).lineHeight}))}));write(name+'.json',value);return value;}
let desk,phone,recipient;
try {
 desk=await chromium.launchPersistentContext(PRIV+'/profile-tools-desktop',{executablePath:chrome,headless:true,viewport:{width:1440,height:1000}});
 const p=desk.pages()[0];p.on('pageerror',e=>observations.push({pageError:String(e)}));
 for(const layout of ['split','stack']){
  await p.goto('http://127.0.0.1:26763/preview-'+layout+'/material-preview.html',{waitUntil:'networkidle'});
  await snap(p,'tool-'+layout+'-1440');
  const m=await p.evaluate(measureWorkspace,{workspace:'#main',records:'.pui-record',text:'#record-meta'});write('tool-'+layout+'-measure.json',m);
 }
 phone=await chromium.launchPersistentContext(PRIV+'/profile-tools-phone',{executablePath:chrome,headless:true,viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const m=phone.pages()[0];
 for(const width of [390,320]){
  await m.setViewportSize({width,height:844});
  await m.goto('http://127.0.0.1:26763/preview-split/material-preview.html',{waitUntil:'networkidle'});
  await snap(m,'tool-split-'+width+'-list');
  await m.locator('[data-record="0"]').tap();await m.locator('#edit-record').tap();
  await snap(m,'tool-split-'+width+'-edit');
 }
 const full='\n12 月 24 日 18:10 本人改期領件；兩卷分袋 R-08。\n\n底片不剪，原始 JPEG、16-bit TIFF 與完整文字都保留。Ruì-Ān／café。';
 await m.locator('#edit-meta').fill(full);
 const capture=await captureDesign(m,{out:EV+'/operated-capture',title:'領件安排編輯',notes:'Full authored multiline CJK value in the active 320px form.'});
 observations.push({capture});
 const nativeBefore=await m.locator('#edit-meta').inputValue();await m.getByRole('button',{name:'套用至預覽',exact:true}).tap();
 const previewAfter=await m.locator('#record-meta').textContent();await snap(m,'tool-applied-preview');
 observations.push({previewEdit:{nativeBefore,previewAfter,exact:nativeBefore===full&&previewAfter===full}});
 recipient=await chromium.launchPersistentContext(PRIV+'/profile-tools-capture-recipient',{executablePath:chrome,headless:true,viewport:{width:320,height:844},offline:true});
 const rp=recipient.pages()[0];await rp.goto('file://'+EV+'/operated-capture/screen.html');await snap(rp,'tool-static-capture-offline');
 const offlineValue=await rp.locator('#edit-meta').inputValue();observations.push({captureOffline:{value:offlineValue,exact:offlineValue===full,online:await rp.evaluate(()=>navigator.onLine)}});
 for(const mode of ['A','B']){
  await m.goto('http://127.0.0.1:26763/preview-split/material-preview.html',{waitUntil:'networkidle'});await m.locator('[data-record="0"]').tap();await m.locator('#edit-record').tap();
  const r=await m.evaluate(enlargeText,mode==='A'?2:{factor:2,includeRoot:false});write('helper-text200-'+mode+'.json',r);await snap(m,'helper-text200-'+mode+'-320-edit');
  const audit=await m.evaluate(auditInterface,{root:'#edit-dialog'});write('helper-text200-'+mode+'-audit.json',audit);observations.push({mode,fontMismatchCount:r.fontMismatchCount,numericLineHeightMismatchCount:r.numericLineHeightMismatchCount,rootFontSize:r.rootFontSize,auditFindingCount:audit.findings.length});
  await m.evaluate(restoreText);
 }
 await p.goto('http://127.0.0.1:26763/preview-split/material-preview.html',{waitUntil:'networkidle'});
 const source=DOC+'/preview-split/material-preview.html';fs.writeFileSync(EV+'/source-before-accept.html',fs.readFileSync(source));
 const controller=await attachSourceDesign(p,{root:DOC+'/preview-split',variants:[
  {id:'split',label:'Split records',selector:'#main',css:'$target > .pui-workspace {grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}',edits:[{path:'material-preview.html',before:'data-layout="split"',after:'data-layout="split" data-review-choice="split"'}]},
  {id:'stack',label:'Stack records',selector:'#main',css:'$target > .pui-workspace {grid-template-columns:minmax(0,1fr)!important}',edits:[{path:'material-preview.html',before:'data-layout="split"',after:'data-layout="stack"'}]}
 ]});
 await p.locator('#record-title').click();
 let state=await p.evaluate(()=>window.__puiDesign.getState());
 for(let i=0;i<6&&state.selection?.selector!=='#main';i++){await p.getByRole('button',{name:'Parent',exact:true}).click();state=await p.evaluate(()=>window.__puiDesign.getState());}
 write('picker-selected.json',state);
 await p.getByRole('button',{name:'Stack records',exact:true}).click();await snap(p,'picker-stack-preview');
 await p.getByRole('button',{name:'Accept',exact:true}).click();
 await p.waitForFunction(()=>window.__puiDesign.getState().decision?.source?.status==='applied');
 const decision=await p.evaluate(()=>window.__puiDesign.getState().decision);write('source-accept-decision.json',decision);
 await controller.dispose();await p.reload({waitUntil:'networkidle'});await snap(p,'source-accepted-reloaded');
 observations.push({sourceAcceptance:{decision,layout:await p.locator('.pui-workspace').getAttribute('data-layout'),overlayRemaining:await p.locator('[data-pui-design-overlay]').count(),sourceChanged:fs.readFileSync(source,'utf8').includes('data-layout="stack"')}});
 write('browser-tools-summary.json',observations);
 console.log(JSON.stringify({ok:true,observations}));
} catch(e){write('browser-tools-first-failure.json',{error:String(e),stack:e.stack,observations});console.log(JSON.stringify({ok:false,error:String(e),observations}));process.exitCode=1;}
finally {for(const c of [recipient,phone,desk])if(c)await c.close();}
