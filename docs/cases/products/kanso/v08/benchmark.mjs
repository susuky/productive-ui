import { chromium, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { measureWorkspace } from "/home/nvidia/ping/productive-ui/skills/productive-ui/scripts/measure-workspace.mjs";
const browser=await chromium.launch();
const runs=[];
for(const name of ["before","after"]){
 for(let trial=0;trial<5;trial++){
  const ctx=await browser.newContext({viewport:{width:1440,height:960},serviceWorkers:"block"});
  const p=await ctx.newPage();
  const after=name==="after";
  const base=after?"http://127.0.0.1:5199":"http://127.0.0.1:4328";
  const url=base+(after?"/?view=home":"/?view=list&scope=all");
  const started=performance.now();
  await p.goto(url,{waitUntil:"domcontentloaded"});
  await expect(p.locator(after?".desk-records":"#workspace-note-list")).toHaveAttribute("aria-busy","false");
  await expect(p.locator(after?".desk-record-open":".note-open").first()).toBeVisible();
  const loadMs=performance.now()-started;
  await p.evaluate(()=>document.fonts.ready);
  if(after)await p.waitForFunction(()=>{const b=document.querySelector(".desk-record-open");return b&&!b.disabled&&Number(getComputedStyle(b).opacity)>.99;});
  const geometry=await p.evaluate(measureWorkspace,after?{workspace:".knowledge-desk",records:".desk-record",text:".desk-record-copy strong"}:{workspace:".notes-pane",records:".note-row",text:".note-row-title > span"});
  const titles=await p.evaluate(({after})=>{
   const outer=document.querySelector(after?".knowledge-desk":".note-list").getBoundingClientRect();
   return [...document.querySelectorAll(after?".desk-record-copy strong":".note-row-title > span")].filter(el=>{const b=el.getBoundingClientRect();return b.top>=outer.top&&b.bottom<=Math.min(outer.bottom,innerHeight)}).map(el=>({text:el.textContent,complete:el.scrollWidth<=el.clientWidth+1,width:Math.round(el.getBoundingClientRect().width)}));
  },{after});
  if(trial===0)await p.screenshot({path:"artifacts/kanso-v08/benchmark-"+name+"-desktop.png"});
  const input=p.getByLabel(after?"搜尋全部知識":"搜尋筆記",{exact:true});
  const startSearch=performance.now();
  const response=p.waitForResponse(r=>{try{const u=new URL(r.url());return u.pathname==="/api/notes"&&u.searchParams.get("q")==="快取";}catch{return false;}});
  await input.fill("快取"); await response;
  await expect(p.locator(after?".desk-record-open":".note-open")).toHaveCount(1);
  await expect(p.locator(after?".desk-records":"#workspace-note-list")).toHaveAttribute("aria-busy","false");
  const searchMs=performance.now()-startSearch;
  if(trial===0)await p.screenshot({path:"artifacts/kanso-v08/benchmark-"+name+"-search.png"});
  const openStart=performance.now();
  await p.locator(after?".desk-record-open":".note-open").click();
  await expect(p.getByLabel("筆記標題",{exact:true})).toHaveValue("快取不是越多越好");
  await expect(p.locator(".note-primary .bn-editor")).toBeVisible();
  const openMs=performance.now()-openStart;
  const backStart=performance.now();
  await p.getByRole("button",{name:"上一頁",exact:true}).click();
  await expect(input).toHaveValue("快取");
  await expect(p.locator(after?".desk-record-open":".note-open")).toBeVisible();
  const returnMs=performance.now()-backStart;
  const row={name,trial,loadMs:Math.round(loadMs),searchMs:Math.round(searchMs),openMs:Math.round(openMs),returnMs:Math.round(returnMs),geometry,titles};
  runs.push(row); console.log("RUN",JSON.stringify({name,trial,loadMs:row.loadMs,searchMs:row.searchMs,openMs:row.openMs,returnMs:row.returnMs,visible:geometry.records.fullyVisible,fullTitles:titles.filter(x=>x.complete).length}));
  await ctx.close();
 }
}
await browser.close();
const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)];
const summaries=["before","after"].map(name=>{const r=runs.filter(x=>x.name===name);return{name,loadMs:median(r.map(x=>x.loadMs)),searchMs:median(r.map(x=>x.searchMs)),openMs:median(r.map(x=>x.openMs)),returnMs:median(r.map(x=>x.returnMs)),visibleRows:r[0].geometry.records.fullyVisible,completeVisibleTitles:r[0].titles.filter(x=>x.complete).length,workspaceWidth:r[0].geometry.workspace.width}});
await writeFile("artifacts/kanso-v08/benchmark.json",JSON.stringify({method:"5 fresh browser contexts per build, same backend and same fixture, 1440x960, service workers blocked. Readiness ends at settled searchable results; document opening ends at visible editable content. Actions are fill search, open result, return using previous-page control.",summaries,runs},null,2));
console.log("SUMMARY",JSON.stringify(summaries));
