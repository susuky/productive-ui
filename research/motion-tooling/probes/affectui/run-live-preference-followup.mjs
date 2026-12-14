import fs from "node:fs/promises";
import path from "node:path";
import http from "node:http";
import {fileURLToPath} from "node:url";
import {chromium} from "../../../node_modules/playwright/index.mjs";
const here=path.dirname(fileURLToPath(import.meta.url));
const html=await fs.readFile(path.join(here,"index.html"),"utf8"),bundle=await fs.readFile(path.join(here,"bundle.js"));
const server=http.createServer((req,res)=>{res.writeHead(200,{"Content-Type":req.url==="/bundle.js"?"text/javascript":"text/html"});res.end(req.url==="/bundle.js"?bundle:html);});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser=await chromium.launch({channel:"chrome",headless:true});
const page=await browser.newPage({viewport:{width:1040,height:800},reducedMotion:"no-preference"});
const results={browser:browser.version(),checks:[],errors:[]};
page.on("pageerror",e=>results.errors.push(e.message));
const wait=ms=>page.waitForTimeout(ms);
const mount=async(kind,props,selector)=>{await page.evaluate(({kind,props})=>window.probe.mount(kind,props),{kind,props});await page.locator(selector).waitFor();await wait(70);};
const snap=selector=>page.locator(selector).evaluate(el=>{
  const r=el.getBoundingClientRect(),s=getComputedStyle(el);
  return {reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,width:r.width,height:r.height,transitionDuration:s.transitionDuration,gridTemplateRows:s.gridTemplateRows,
    activeAnimations:el.getAnimations({subtree:true}).filter(a=>a.playState==="running").map(a=>({type:a.constructor.name,property:a.transitionProperty||null,name:a.animationName||null,target:a.effect.target?.getAttribute("class"),duration:a.effect.getTiming().duration,currentTime:a.currentTime,keyframes:a.effect.getKeyframes().map(k=>Object.fromEntries(Object.entries(k).filter(([key])=>["width","height","gridTemplateRows","opacity","transform"].includes(key))))}))};
});
try{
 await page.goto("http://127.0.0.1:"+server.address().port);await page.waitForFunction(()=>!!window.probe);
 await mount("thinking",{phases:["Queued","Reading the approved source"],phase:0},".ui-tlc");await wait(550);
 await page.evaluate(()=>window.probe.patch({phase:1}));await wait(50);
 const thinkingBefore=await snap(".ui-tlc__text");
 await page.emulateMedia({reducedMotion:"reduce"});const thinkingAtSwitch=await snap(".ui-tlc__text");await wait(120);
 const thinkingAfter=await snap(".ui-tlc__text");await wait(500);const thinkingFinal=await snap(".ui-tlc__text");
 results.checks.push({id:"thinking-midflight-width-reduction",result:Math.abs(thinkingAtSwitch.width-thinkingAfter.width)>0.5?"observed-failure":"pass",before:thinkingBefore,atSwitch:thinkingAtSwitch,after120ms:thinkingAfter,final:thinkingFinal});
 await page.emulateMedia({reducedMotion:"no-preference"});
 await mount("tool",{name:"search_web",status:"success",duration:1234,args:{q:"motion"},result:{rows:Array.from({length:40},(_,i)=>({id:i,text:"Complete line "+i}))}},".ui-tclc");await wait(400);
 await page.locator(".ui-tclc__head").click();await wait(55);
 const toolBefore=await snap(".ui-tclc__body");
 await page.emulateMedia({reducedMotion:"reduce"});const toolAtSwitch=await snap(".ui-tclc__body");await wait(120);
 const toolAfter=await snap(".ui-tclc__body");await wait(650);const toolFinal=await snap(".ui-tclc__body");
 results.checks.push({id:"tool-midflight-body-reduction",result:Math.abs(toolAtSwitch.height-toolAfter.height)>0.5?"observed-failure":"pass",before:toolBefore,atSwitch:toolAtSwitch,after120ms:toolAfter,final:toolFinal});
 await page.getByRole("button",{name:"Show all",exact:true}).click();await wait(100);
 await page.locator("#before").focus();const sequence=[];
 for(let i=0;i<8;i++){
  await page.keyboard.press("Tab");
  const focus=await page.evaluate(()=>({tag:document.activeElement.tagName,id:document.activeElement.id,cls:document.activeElement.getAttribute("class"),label:document.activeElement.getAttribute("aria-label"),text:document.activeElement.textContent.slice(0,60)}));
  sequence.push(focus);if(focus.id==="after")break;
 }
 results.checks.push({id:"tool-long-result-chrome-tab-order",result:sequence.some(s=>s.tag==="PRE")?"pass-in-chrome":"observed-failure",sequence,scope:"Chrome keyboard observation; Safari warning in the initial axe result is not a Safari execution."});
 results.complete=true;
}catch(e){results.harnessError=String(e.stack||e);process.exitCode=1;}
finally{
 results.finishedAt=new Date().toISOString();await fs.writeFile(path.join(here,"evidence/live-preference-followup.json"),JSON.stringify(results,null,2)+"\n");console.log(JSON.stringify(results));await browser.close();await new Promise(r=>server.close(r));
}
