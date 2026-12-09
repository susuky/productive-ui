import {chromium} from 'playwright';
import fs from 'node:fs';
import {captureDesign} from './skill-342/scripts/capture-design.mjs';
const DOC='/home/nvidia/ping/productive-ui/docs/reviews/v08/novice-product-cold-345/phase2';
const EV='/home/nvidia/ping/productive-ui/evidence/v08/novice-product-cold-345/phase2/capture-repro';
const PRIV='/home/nvidia/ping/productive-ui/.artifacts/novice-product-cold-345/phase2';
const CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
fs.mkdirSync(EV,{recursive:true});
const input=JSON.parse(fs.readFileSync(DOC+'/../inputs/new-work.json','utf8')).note;
fs.writeFileSync(EV+'/input-prose.txt',input);
const opts={executablePath:CHROME,headless:true,viewport:{width:320,height:844},isMobile:true,hasTouch:true};
const observe=()=>{const e=document.querySelector('#note'),d=document.querySelector('#editor'),r=d.getBoundingClientRect();return {url:location.href,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scale:visualViewport.scale},windowScroll:{x:scrollX,y:scrollY},textarea:{value:e.value,scrollTop:e.scrollTop,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,selectionStart:e.selectionStart,selectionEnd:e.selectionEnd},dialog:{open:d.open,modal:d.matches(':modal'),rect:{x:r.x,y:r.y,width:r.width,height:r.height},backdrop:getComputedStyle(d,'::backdrop').backgroundColor},online:navigator.onLine}};
let source,recipient;
try{
source=await chromium.launchPersistentContext(PRIV+'/profile-capture-repro-source',opts);let p=source.pages()[0];await p.goto('http://127.0.0.1:26763/capture-repro.html');await p.locator('#open').tap();await p.locator('#note').fill(input);await p.locator('#note').press('Control+End');
const before=await p.evaluate(observe);fs.writeFileSync(EV+'/source-observation.json',JSON.stringify(before,null,2));
const result=await captureDesign(p,{out:EV+'/capture',title:'Capture modal and textarea scroll',notes:'Exact active modal state at 320x844.'});
recipient=await chromium.launchPersistentContext(PRIV+'/profile-capture-repro-offline',{...opts,offline:true});let q=recipient.pages()[0];await q.goto('file://'+EV+'/capture/screen.html');const after=await q.evaluate(observe);await q.screenshot({path:EV+'/offline-output.png',fullPage:true});fs.writeFileSync(EV+'/output-observation.json',JSON.stringify(after,null,2));
const comparison={captureStatus:result.status,fullValueEqual:before.textarea.value===after.textarea.value,viewportEqual:JSON.stringify(before.viewport)===JSON.stringify(after.viewport),dialogBoundsEqual:JSON.stringify(before.dialog.rect)===JSON.stringify(after.dialog.rect),originalTextScrollTop:before.textarea.scrollTop,outputTextScrollTop:after.textarea.scrollTop,originalModal:before.dialog.modal,outputModal:after.dialog.modal,sourceBackdrop:before.dialog.backdrop,outputBackdrop:after.dialog.backdrop,outputOffline:!after.online};
fs.writeFileSync(EV+'/comparison.json',JSON.stringify(comparison,null,2));console.log(JSON.stringify(comparison));
}finally{if(recipient)await recipient.close();if(source)await source.close();}
