import fs from 'node:fs';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui',out=root+'/evidence/v08/skill-refinement-359';
const file=root+'/evidence/v08/atlas-cold-354/phase2-active-editor-capture/screen.html';
const raw=fs.readFileSync(file,'utf8'),expected=JSON.parse(raw.match(/<script[^>]*id=["']pui-capture-state["'][^>]*>([\s\S]*?)<\/script>/)[1]);
const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try {
const context=await browser.newContext({viewport:{width:expected.window.width,height:expected.window.height},deviceScaleFactor:expected.window.dpr,hasTouch:expected.window.touch,isMobile:expected.window.touch,offline:true});
const p=await context.newPage();await p.goto('file://'+file);await p.waitForFunction(()=>window.__puiCaptureReplay?.status==='replayed');
const observe=()=>p.evaluate(()=>{const e=document.querySelector('textarea'),c=getComputedStyle(e);return {value:e.value,scrollTop:e.scrollTop,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,rect:e.getBoundingClientRect().toJSON(),selection:[e.selectionStart,e.selectionEnd,e.selectionDirection],styles:Object.fromEntries([...c].map(k=>[k,c.getPropertyValue(k)]))}});
const result={browserVersion:await browser.version(),expected,original:await observe()};
await p.screenshot({path:out+'/capture354-padding-trial-before.png',fullPage:true});
await p.evaluate(()=>{const e=document.querySelector('textarea');e.style.scrollbarGutter='stable';const s=JSON.parse(document.getElementById('pui-capture-state').textContent);e.scrollTop=s.nodes.find(n=>String(n.id)===e.dataset.puiCapture).scroll.y});
await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
result.stableGutter=await observe();
const source=JSON.parse(fs.readFileSync(out+'/capture354-diagnostic.json','utf8')).initial.textareas[0];
const targetWidth=source.clientWidth-parseFloat(source.styles['padding-left'])-parseFloat(source.styles['padding-right']);
await p.evaluate(targetWidth=>{const e=document.querySelector('textarea'),c=getComputedStyle(e),available=e.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight);e.style.paddingRight=(parseFloat(c.paddingRight)+available-targetWidth)+'px';e.scrollTop=236;},targetWidth);
result.preservedContentWidth=await observe();
await p.screenshot({path:out+'/capture354-padding-trial-after.png',fullPage:true});
fs.writeFileSync(out+'/capture354-padding-trial.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(Object.fromEntries(Object.entries(result).map(([k,v])=>[k,k==='expected'?{window:v.window}:v.styles?{...v,styles:{font:v.styles.font,fontFamily:v.styles['font-family'],lineHeight:v.styles['line-height'],'scrollbar-gutter':v.styles['scrollbar-gutter']}}:v])),null,2));
} finally {await browser.close();}
