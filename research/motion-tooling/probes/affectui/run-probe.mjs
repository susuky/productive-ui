import fs from "node:fs/promises";
import path from "node:path";
import http from "node:http";
import {fileURLToPath} from "node:url";
import * as esbuild from "../runtime/node_modules/esbuild/lib/main.js";
import {chromium} from "../../../node_modules/playwright/index.mjs";

const here=path.dirname(fileURLToPath(import.meta.url));
const evidence=path.join(here,"evidence");
await fs.mkdir(evidence,{recursive:true});
const sourceVersion=JSON.parse(await fs.readFile(path.join(here,"source-version.json"),"utf8"));
// The complete source inventory is retained in evidence/affectui-inventory.json.
// This replay loads only the five operated source files.
const built=await esbuild.build({
  absWorkingDir:here,entryPoints:["probe.tsx"],outfile:path.join(here,"bundle.js"),
  bundle:true,minify:true,jsx:"automatic",target:"es2022",format:"esm",
  nodePaths:[path.resolve(here,"../runtime/node_modules")],define:{"process.env.NODE_ENV":'"production"'},
  metafile:true,logLevel:"silent"
});
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Affect UI source probe</title><style>*{box-sizing:border-box}body{margin:0;padding:24px;background:#f5f5f5;color:#171717;font:16px/1.5 system-ui,sans-serif}main{max-width:720px;margin:auto}h1{font-size:20px}#case{max-width:480px;margin:20px 0;min-width:0}#before,#after{font:inherit;padding:6px 12px}#case:has(.ui-nt){font-size:40px}@media(max-width:400px){body{padding:16px}}</style></head><body><main><h1>Affect UI source probe</h1><button id="before">Before component</button><div id="case"></div><button id="after">After component</button></main><script type="module" src="/bundle.js"></script></body></html>';
await fs.writeFile(path.join(here,"index.html"),html);
const server=http.createServer(async(req,res)=>{
  const pathname=new URL(req.url,"http://localhost").pathname;
  if(pathname==="/"||pathname==="/index.html"){res.writeHead(200,{"Content-Type":"text/html"});res.end(html);return;}
  if(pathname==="/bundle.js"){res.writeHead(200,{"Content-Type":"text/javascript"});res.end(await fs.readFile(path.join(here,"bundle.js")));return;}
  res.writeHead(404);res.end("Not found");
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const origin="http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({channel:"chrome",headless:true});
const context=await browser.newContext({viewport:{width:1040,height:800},permissions:["clipboard-read","clipboard-write"],reducedMotion:"no-preference"});
const page=await context.newPage();
const errors=[], requests=[], checks=[];
page.on("pageerror",e=>errors.push(e.message));
page.on("request",r=>requests.push(r.url()));
const report={
  source:sourceVersion,environment:{
    browser:browser.version(),
    react:JSON.parse(await fs.readFile(path.resolve(here,"../runtime/node_modules/react/package.json"),"utf8")).version,
    playwright:JSON.parse(await fs.readFile(path.resolve(here,"../../../node_modules/playwright/package.json"),"utf8")).version,
    esbuild:esbuild.version,viewport:{width:1040,height:800},offlineBundled:true
  },checks,errors,requests
};
const record=(id,result,observed,classification="behavior")=>{
  checks.push({id,result,classification,observed});
  process.stdout.write(JSON.stringify(checks.at(-1))+"\n");
};
const wait=ms=>page.waitForTimeout(ms);
const mount=async(kind,props,selector)=>{
  await page.evaluate(({kind,props})=>window.probe.mount(kind,props),{kind,props});
  await page.locator(selector).waitFor({state:"attached"});
  await wait(50);
};
const patch=async props=>{await page.evaluate(props=>window.probe.patch(props),props);await wait(45);};
const active=()=>page.evaluate(()=>{
  const el=document.activeElement,r=el.getBoundingClientRect();
  let clip={left:r.left,top:r.top,right:r.right,bottom:r.bottom};
  for(let a=el.parentElement;a;a=a.parentElement){
    const s=getComputedStyle(a),ar=a.getBoundingClientRect();
    if(/hidden|clip|scroll|auto/.test(s.overflowX)){clip.left=Math.max(clip.left,ar.left);clip.right=Math.min(clip.right,ar.right);}
    if(/hidden|clip|scroll|auto/.test(s.overflowY)){clip.top=Math.max(clip.top,ar.top);clip.bottom=Math.min(clip.bottom,ar.bottom);}
  }
  const paintedWidth=Math.max(0,clip.right-clip.left),paintedHeight=Math.max(0,clip.bottom-clip.top);
  return {tag:el.tagName,id:el.id,text:el.textContent,rect:{x:r.x,y:r.y,width:r.width,height:r.height},
    visibleFraction:r.width*r.height?paintedWidth*paintedHeight/(r.width*r.height):0,
    collapsedBody:el.closest(".ui-dic__body")?.getAttribute("data-open"),
    ancestorInert:!!el.closest("[inert]")};
});
const numberState=()=>page.evaluate(()=>({
  reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,
  text:document.querySelector(".ui-nt__sr")?.textContent,
  digits:[...document.querySelectorAll(".ui-nt__stack")].map(s=>{
    const cell=s.firstElementChild.getBoundingClientRect().height;
    const transform=getComputedStyle(s).transform;
    const y=new DOMMatrixReadOnly(transform).m42;
    return {transform,position:-y/cell,roundedDigit:Math.round(-y/cell)%10};
  })
}));
const decisionA={id:"renewal",title:"Renew research seats?",detail:"12 seats · renewal due tomorrow",primary:"Renew",secondary:"Review"};
const decisionB={id:"publish",title:"Publish the revised budget?",detail:"Review the final amount before publishing",primary:"Publish",secondary:"Hold",collapsed:true};
try {
  await page.goto(origin);
  await page.waitForFunction(()=>!!window.probe);
  await page.addScriptTag({path:path.resolve(here,"../../../node_modules/axe-core/axe.min.js")});

  await mount("decision",{decisions:[decisionA,decisionB]},".ui-dic");
  await page.locator("#before").focus();
  const sequence=[];
  for(let i=0;i<4;i++){await page.keyboard.press("Tab");sequence.push(await active());}
  const hidden=sequence.at(-1);
  const initialAria=await page.locator("#case").ariaSnapshot();
  await page.screenshot({path:path.join(evidence,"decision-collapsed-keyboard.png"),fullPage:true});
  await page.keyboard.press("Enter");
  await wait(35);
  const hiddenEvents=await page.evaluate(()=>window.probe.events.slice());
  record("decision-collapsed-keyboard",hidden.visibleFraction<0.2&&hidden.text==="Publish"&&hiddenEvents.some(e=>e.id==="publish")?"observed-failure":"inspect",
    {sequence,hiddenActionEvents:hiddenEvents,ariaSnapshot:initialAria},"accessibility");

  await mount("decision",{decisions:[decisionA],pending:true},".ui-dic");
  await page.getByRole("button",{name:"Renew",exact:true}).focus();
  await page.keyboard.press("Enter");
  await wait(30);
  const optimistic=await page.evaluate(()=>({confirmation:document.querySelector(".ui-dic__done")?.textContent,count:document.querySelector(".ui-dic__head")?.textContent,focus:document.activeElement.tagName,events:window.probe.events.slice()}));
  await wait(1150);
  const gone=await page.locator(".ui-dic__row").evaluate(el=>({gone:el.hasAttribute("data-gone"),inert:el.inert}));
  record("decision-pending-callback",optimistic.confirmation?.includes("Renew")&&gone.gone?"observed-contract-limit":"inspect",{requestStillUnresolved:true,immediate:optimistic,after1180ms:gone},"async-state");

  await mount("decision",{decisions:[decisionA]},".ui-dic");
  await patch({decisions:[decisionA,decisionB]});
  const appended=await page.locator(".ui-dic__item").nth(1).evaluate(el=>({open:el.hasAttribute("data-open"),titleTag:el.querySelector(".ui-dic__title").tagName}));
  record("decision-new-collapsed-item",appended.open?"observed-failure":"pass",appended,"live-props");

  await mount("tool",{name:"search_web",summary:"Searching the project sources",status:"running",args:{query:"motion accessibility",locale:"zh-TW"},startedAt:Date.now()-800,retryRuns:true},".ui-tclc");
  const firstTime=await page.locator(".ui-tclc__time").innerText();
  await wait(260);
  const secondTime=await page.locator(".ui-tclc__time").innerText();
  await page.locator(".ui-tclc__head").focus();await page.keyboard.press("Tab");
  const closedFocus=await active();
  const closedState=await page.locator(".ui-tclc__body").evaluate(el=>({inert:el.inert,ariaExpanded:document.querySelector(".ui-tclc__head").getAttribute("aria-expanded"),live:document.querySelector(".ui-tclc-sr").textContent}));
  record("tool-running-and-closed-keyboard",firstTime!==secondTime&&closedFocus.id==="after"&&closedState.inert?"pass":"observed-failure",{firstTime,secondTime,closedFocus,closedState},"live-state-and-accessibility");
  await patch({status:"error",error:"Connection paused; try again."});
  const errorState=await page.locator(".ui-tclc").evaluate(el=>({open:el.hasAttribute("data-open"),live:el.querySelector(".ui-tclc-sr").textContent,error:el.querySelector(".ui-tclc__error-text").textContent}));
  await page.getByRole("button",{name:"Retry",exact:true}).focus();await page.keyboard.press("Enter");await wait(60);
  const retry=await page.locator(".ui-tclc").evaluate(el=>({status:el.dataset.status,open:el.hasAttribute("data-open"),events:window.probe.events.slice()}));
  record("tool-failure-and-retry",errorState.open&&retry.status==="running"&&!retry.open&&retry.events.some(e=>e.type==="retry")?"pass":"observed-failure",{errorState,retry},"live-state");
  const result={total:4950,currency:"USD",note:"原始資料完整保留 👨‍👩‍👧‍👦",rows:Array.from({length:48},(_,i)=>({id:i+1,item:"Line "+(i+1),amount:100+i}))};
  await patch({status:"success",duration:1234,result});
  await page.locator(".ui-tclc__head").click();await wait(650);
  const resultSection=page.locator(".ui-tclc__section").filter({has:page.locator(".ui-tclc__label",{hasText:"Result"})});
  const shown=await resultSection.locator("pre").innerText();
  await page.getByRole("button",{name:"Copy result",exact:true}).click();
  const clipboard=await page.evaluate(()=>navigator.clipboard.readText());
  const capBefore=await resultSection.locator("pre").evaluate(el=>({height:el.clientHeight,scrollHeight:el.scrollHeight,maxHeight:getComputedStyle(el).maxHeight,capped:el.hasAttribute("data-capped")}));
  await resultSection.getByRole("button",{name:"Show all",exact:true}).click();await wait(300);
  const capAfter=await resultSection.locator("pre").evaluate(el=>({height:el.clientHeight,scrollHeight:el.scrollHeight,maxHeight:getComputedStyle(el).maxHeight,scroll:el.hasAttribute("data-scroll")}));
  record("tool-result-copy-and-cap",shown===JSON.stringify(result,null,2)&&clipboard===shown&&capBefore.capped&&capAfter.scroll?"pass":"observed-failure",
    {resultExact:shown===JSON.stringify(result,null,2),clipboardExact:clipboard===shown,displayedDuration:await page.locator(".ui-tclc__time").innerText(),capBefore,capAfter},"payload-and-controls");
  await page.setViewportSize({width:320,height:560});await wait(150);
  const mobile=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,cardWidth:document.querySelector(".ui-tclc").getBoundingClientRect().width}));
  const axe=await page.evaluate(async()=>{const r=await window.axe.run("#case",{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa","wcag22aa"]}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),passes:r.passes.length,incomplete:r.incomplete.map(x=>x.id)};});
  await page.screenshot({path:path.join(evidence,"tool-card-mobile.png"),fullPage:true});
  record("tool-mobile-and-axe",mobile.scrollWidth<=mobile.viewport&&axe.violations.length===0?"pass":"observed-failure",{mobile,axe},"layout-and-accessibility");
  await page.setViewportSize({width:1040,height:800});
  await patch({status:"running",startedAt:Date.now()});
  await page.emulateMedia({reducedMotion:"reduce"});await wait(60);
  const toolReduced=await page.locator(".ui-tclc").evaluate(el=>({running:el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length,spinnerAnimation:getComputedStyle(el.querySelector(".ui-tclc__spinner")).animationDuration,live:el.querySelector(".ui-tclc-sr").textContent}));
  record("tool-live-reduced-motion",toolReduced.running===0?"pass":"observed-failure",toolReduced,"motion");

  await page.emulateMedia({reducedMotion:"no-preference"});
  await mount("number",{value:10,locale:"en-US"},".ui-nt");await wait(1000);
  const numberInitial=await numberState();
  await patch({value:98});
  await wait(60);
  const beforeReduce=await numberState();
  await page.emulateMedia({reducedMotion:"reduce"});
  const reduceStart=await numberState();await wait(140);
  const reduceLater=await numberState();
  const moved=reduceStart.digits.some((d,i)=>Math.abs(d.position-reduceLater.digits[i].position)>0.01);
  await wait(850);
  const numberFinal=await numberState();
  record("number-live-reduced-motion",moved?"observed-failure":"pass",{initial:numberInitial,beforeReduce,reduceStart,after140ms:reduceLater,final:numberFinal,movedAfterPreferenceChanged:moved},"motion");
  await patch({value:12345});
  const initiallyReduced=await numberState();await wait(150);
  const initiallyReducedLater=await numberState();
  record("number-reduced-before-value-update",initiallyReduced.text==="12,345"&&initiallyReduced.digits.map(x=>x.roundedDigit).join("")==="12345"&&JSON.stringify(initiallyReduced.digits)===JSON.stringify(initiallyReducedLater.digits)?"pass":"observed-failure",{initiallyReduced,after150ms:initiallyReducedLater},"motion");
  await page.emulateMedia({reducedMotion:"no-preference"});
  await patch({value:76543});await wait(85);const retargetBefore=await numberState();
  await patch({value:24680});await wait(1000);const retargetFinal=await numberState();
  record("number-midflight-retarget",retargetFinal.digits.map(x=>x.roundedDigit).join("")==="24680"?"pass":"observed-failure",{beforeSecondTarget:retargetBefore,final:retargetFinal},"live-state");

  const multilingual="全額退款👨‍👩‍👧‍👦e\u0301";
  await mount("text",{text:multilingual,by:"char",duration:1500,stagger:100},".ui-trv");
  const textBefore=await page.locator(".ui-trv").evaluate(el=>({parts:[...el.querySelectorAll(".ui-trv__p")].map(x=>x.textContent),sr:el.querySelector(".ui-trv__sr").textContent,ariaHidden:el.querySelector('[aria-hidden="true"]')!==null,running:el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length}));
  await page.emulateMedia({reducedMotion:"reduce"});await wait(60);
  const textAfter=await page.locator(".ui-trv").evaluate(el=>({running:el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length,parts:[...el.querySelectorAll(".ui-trv__p")].map(x=>({text:x.textContent,opacity:getComputedStyle(x).opacity,filter:getComputedStyle(x).filter,transform:getComputedStyle(x).transform}))}));
  record("text-graphemes-and-live-reduced-motion",textBefore.parts.length===6&&textBefore.sr===multilingual&&textAfter.running===0&&textAfter.parts.every(p=>p.opacity==="1"&&p.filter==="none"&&p.transform==="none")?"pass":"observed-failure",{before:textBefore,after:textAfter},"motion-and-accessibility");

  await page.emulateMedia({reducedMotion:"no-preference"});
  await mount("thinking",{phases:["Queued","Reading approved source"],phase:0,interval:200},".ui-tlc");
  await wait(250);
  const held=await page.locator(".ui-tlc__label:not(.ui-tlc__label--out)").innerText();
  await patch({phase:1});await wait(100);
  const changed=await page.locator(".ui-tlc__label:not(.ui-tlc__label--out)").innerText();
  await page.emulateMedia({reducedMotion:"reduce"});await wait(80);
  const thinkerReduced=await page.locator(".ui-tlc").evaluate(el=>({running:el.getAnimations({subtree:true}).filter(a=>a.playState==="running").length,role:el.getAttribute("role"),live:el.getAttribute("aria-live")}));
  await patch({done:true,doneLabel:"Ready"});
  const done=await page.locator(".ui-tlc__label:not(.ui-tlc__label--out)").innerText();
  record("thinking-controlled-phase-and-reduced-motion",held==="Queued"&&changed==="Reading approved source"&&done==="Ready"&&thinkerReduced.running===0?"pass":"observed-failure",{held,changed,done,thinkerReduced},"live-state-and-motion");
  report.completed=true;
} catch(error) {
  report.harnessError=String(error.stack||error);
  process.exitCode=1;
} finally {
  report.finishedAt=new Date().toISOString();
  report.bundleBytes=(await fs.stat(path.join(here,"bundle.js"))).size;
  report.summary=Object.fromEntries([...new Set(checks.map(x=>x.result))].map(s=>[s,checks.filter(x=>x.result===s).length]));
  await fs.writeFile(path.join(evidence,"results.json"),JSON.stringify(report,null,2)+"\n");
  process.stdout.write(JSON.stringify({summary:report.summary,harnessError:report.harnessError,errors,results:".artifacts/support-motion/affectui/evidence/results.json"})+"\n");
  await context.close();await browser.close();await new Promise(resolve=>server.close(resolve));
}
