import fs from 'node:fs';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui', out=root+'/evidence/v08/skill-refinement-359';
const file=root+'/evidence/v08/atlas-cold-354/phase2-active-editor-capture/screen.html';
const raw=fs.readFileSync(file,'utf8');
const expected=JSON.parse(raw.match(/<script[^>]*id=["']pui-capture-state["'][^>]*>([\s\S]*?)<\/script>/)[1]);
const browser=await chromium.connectOverCDP('http://127.0.0.1:26969');
const context=await browser.newContext({viewport:{width:expected.window.width,height:expected.window.height},deviceScaleFactor:expected.window.dpr,hasTouch:expected.window.touch,offline:true});
const p=await context.newPage();
await p.goto('file://'+file);
await p.waitForFunction(()=>window.__puiCaptureReplay?.status==='replayed');
const observe=()=>p.evaluate(()=>({viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},textareas:[...document.querySelectorAll('textarea')].map(e=>({id:e.id,capture:e.getAttribute('data-pui-capture'),value:e.value,defaultValue:e.defaultValue,scrollTop:e.scrollTop,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,rect:e.getBoundingClientRect().toJSON(),selection:[e.selectionStart,e.selectionEnd,e.selectionDirection],styles:Object.fromEntries([...getComputedStyle(e)].map(k=>[k,getComputedStyle(e).getPropertyValue(k)]))})),replay:window.__puiCaptureReplay}));
const result={source:file,expected,initial:await observe(),trials:[]};
await p.screenshot({path:out+'/capture354-first-cold.png',fullPage:true});
for(const trial of ['value','defaultValue','focus','selection','scroll']){
 await p.evaluate(trial=>{
  const e=document.querySelector('textarea'),state=JSON.parse(document.getElementById('pui-capture-state').textContent),item=state.nodes.find(n=>String(n.id)===e.getAttribute('data-pui-capture'));
  if(trial==='value')e.value=e.value;
  if(trial==='defaultValue')e.defaultValue=e.value;
  if(trial==='focus'){e.blur();e.focus({preventScroll:true});}
  if(trial==='selection')e.setSelectionRange(...item.selection);
  e.scrollTop=item.scroll.y;
 },trial);
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 result.trials.push({trial,observed:await observe()});
}
fs.writeFileSync(out+'/capture354-diagnostic.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({initial:result.initial.textareas.map(({styles,...e})=>e),trials:result.trials.map(t=>({trial:t.trial,textareas:t.observed.textareas.map(({styles,...e})=>e)}))},null,2));
await context.close();await browser.close();
