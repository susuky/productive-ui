import {chromium,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch(),runs=[];
for(let trial=0;trial<5;trial++)for(const name of (trial%2?['after','before']:['before','after'])){
 const after=name==='after',ctx=await browser.newContext({viewport:{width:1440,height:960},serviceWorkers:'block'}),page=await ctx.newPage();
 const base=after?'http://127.0.0.1:5199':'http://127.0.0.1:4328';
 await page.goto(base+(after?'/?view=home':'/?view=list&scope=all'),{waitUntil:'domcontentloaded'});
 await expect(page.locator(after?'.desk-records':'#workspace-note-list')).toHaveAttribute('aria-busy','false');
 const input=page.getByLabel(after?'搜尋全部知識':'搜尋筆記',{exact:true});
 await input.fill('快取');
 const result=page.locator(after?'.desk-record-open':'.note-open');await expect(result).toHaveCount(1);
 await expect(page.locator(after?'.desk-records':'#workspace-note-list')).toHaveAttribute('aria-busy','false');
 await page.evaluate(selector=>{
  window.__openingProbe={};
  document.querySelector(selector).addEventListener('pointerdown',()=>{
   const probe=window.__openingProbe;probe.start=performance.now();
   const frame=()=>{const el=document.querySelector('.note-primary .bn-editor [contenteditable=true]')||document.querySelector('.note-primary .bn-editor[contenteditable=true]');if(el&&el.getBoundingClientRect().height>0&&!el.closest('[hidden]')){probe.ready=performance.now();probe.ms=probe.ready-probe.start;probe.resources=performance.getEntriesByType('resource').filter(x=>x.startTime>probe.start-400&&(/assets|notes|collab/.test(x.name))).map(x=>({name:new URL(x.name).pathname,start:Math.round(x.startTime-probe.start),duration:Math.round(x.duration),bytes:x.transferSize}));}else requestAnimationFrame(frame)};requestAnimationFrame(frame)
  },{once:true});
 },after?'.desk-record-open':'.note-open');
 await result.click();await page.waitForFunction(()=>window.__openingProbe.ready,null,{timeout:10000});
 const probe=await page.evaluate(()=>window.__openingProbe);runs.push({trial,name,...probe});console.log(JSON.stringify({trial,name,ms:Math.round(probe.ms)}));await ctx.close();
}
await browser.close();
const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
const summaries=['before','after'].map(name=>({name,medianMs:median(runs.filter(r=>r.name===name).map(r=>r.ms))}));
await writeFile('artifacts/kanso-v08/'+(process.argv[2]||'open-trace-initial')+'.json',JSON.stringify({method:'5 alternating cold browser contexts per build. Browser performance clock from actual pointerdown to first rendered editable content, sampled each animation frame. Same fixture/backend.',summaries,runs},null,2));console.log(JSON.stringify(summaries));
