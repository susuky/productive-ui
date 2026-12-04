import {spawn} from "node:child_process";
import {mkdtemp, mkdir, readFile, writeFile} from "node:fs/promises";
import {join, dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createRequire} from "node:module";
const require=createRequire("/home/nvidia/ping/kanso/package.json");
const {chromium,expect}=require("@playwright/test");
const out=dirname(fileURLToPath(import.meta.url));
const phase=process.argv[2]||"before",dist=process.argv[3]||"/tmp/kanso-v08/dist-iteration8";
const data=await mkdtemp("/tmp/kanso-v08/iteration9-"+phase+"-");
const base="http://127.0.0.1:4378";
const child=spawn(process.execPath,[join(out,"fixture.mjs")],{env:{...process.env,KANSO_V08_DIST:dist,KANSO_V08_DATA:data,KANSO_V08_PORT:"4378",KANSO_V08_PREVIEW:"4379"},stdio:["ignore","pipe","pipe"]});
let log="";child.stdout.on("data",b=>log+=b);child.stderr.on("data",b=>log+=b);
let browser,page;const checks=[],observations=[],errors=[];
const check=(name,passed,detail)=>checks.push({name,passed,...(detail===undefined?{}:{detail})});
const near=(a,b,eps=1)=>Math.abs(a-b)<=eps;
const settle=async()=>{await page.waitForTimeout(450);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
const snap=async name=>{await settle();await page.screenshot({path:join(out,"evidence",phase+"-"+name+".png")});};
const canvas=async()=>page.locator(".excalidraw").evaluate(el=>{
 let fiber=el[Object.keys(el).find(k=>k.startsWith("__reactFiber$"))];
 while(fiber){const app=fiber.stateNode;if(app?.state?.zoom&&app.scene?.getNonDeletedElements){
 const s=app.state,z=s.zoom.value,r=el.getBoundingClientRect(),items=app.scene.getNonDeletedElements();
 const cards=items.filter(x=>x.customData?.noteId&&!x.customData?.noteCardPart).map(c=>{
 const b={x:(c.x+s.scrollX)*z+s.offsetLeft,y:(c.y+s.scrollY)*z+s.offsetTop,width:c.width*z,height:c.height*z};
 return{id:c.id,noteId:c.customData.noteId,x:c.x,y:c.y,width:c.width,height:c.height,box:b,fullyVisible:b.x>=r.x-1&&b.y>=r.y-1&&b.x+b.width<=r.right+1&&b.y+b.height<=r.bottom+1,parts:items.filter(x=>x.customData?.noteCardId===c.id).map(p=>({id:p.id,part:p.customData.noteCardPart,text:p.originalText,fontSize:p.fontSize,paintedSize:p.fontSize*z}))};});
 return{stage:{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom},zoom:z,scrollX:s.scrollX,scrollY:s.scrollY,center:{x:r.width/(2*z)-s.scrollX,y:r.height/(2*z)-s.scrollY},selected:Object.keys(s.selectedElementIds),cards,scene:items.map(x=>({id:x.id,x:x.x,y:x.y,width:x.width,height:x.height,text:x.originalText,customData:x.customData}))};
 }fiber=fiber.return;}return null;
});
const editor=()=>page.getByRole("textbox",{name:"筆記內容",exact:true});
const editorMetrics=()=>page.evaluate(()=>{
 const box=s=>{let e=document.querySelector(s),r=e?.getBoundingClientRect();return r?{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,display:getComputedStyle(e).display}:null;};
 const sel=getSelection(),r=sel?.rangeCount?sel.getRangeAt(0).getBoundingClientRect():null;
 const t=box(".block-formatting"),w=box(".note-workspace.kind-document");
 return{height:innerHeight,title:box(".document-title"),heading:box(".document-heading"),toolbar:t,surface:w,scroll:document.querySelector(".note-workspace.kind-document")?.scrollTop,bodyHeight:Math.max(0,Math.min(innerHeight,w?.bottom||innerHeight)-(t?.bottom||0)),caret:r?{x:r.x,y:r.y,height:r.height,bottom:r.bottom}:null,url:location.search,state:history.state,backLabel:document.querySelector(".mobile-back")?.getAttribute("aria-label")};
});
const insert=async title=>{await page.getByRole("button",{name:"插入筆記",exact:true}).click();const p=page.getByRole("combobox",{name:"搜尋要插入的筆記",exact:true});await p.fill(title);await p.press("Enter");await expect(page.getByRole("button",{name:"開啟原筆記",exact:true})).toBeVisible();await settle();};
const openCanvas=async()=>{await page.goto(base+"/?view=home");await page.locator('[data-desk-note="v08-canvas"]').click();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();};
try{
 await mkdir(join(out,"evidence"),{recursive:true});
 for(let i=0;i<100;i++){try{if(log.includes("KANSO_V08_FIXTURE") && (await fetch(base+"/api/health")).ok)break;}catch{}if(child.exitCode!==null)throw Error("Fixture exited: "+log);await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch();const context=await browser.newContext({viewport:{width:320,height:568},locale:"zh-TW",serviceWorkers:"block"});page=await context.newPage();page.setDefaultTimeout(12000);page.on("pageerror",e=>errors.push(e.message));
 await openCanvas();await page.setViewportSize({width:390,height:640});await insert("快取不是越多越好");await page.setViewportSize({width:320,height:568});await insert("間隔練習的設計");await page.setViewportSize({width:1440,height:900});await page.getByRole("button",{name:"顯示全部內容",exact:true}).click();await settle();
 const capture=async name=>{const c=await canvas().catch(()=>null),stored=await page.evaluate(()=>JSON.parse(localStorage.getItem("kanso-canvas-view-v08-canvas")||"{}"));observations.push({name,camera:c,stored});console.log(name,JSON.stringify({camera:c?{stage:c.stage,center:c.center,zoom:c.zoom,scrollX:c.scrollX,scrollY:c.scrollY}:null,stored}));};
 await capture("fit");const desktop=await canvas(),b=desktop.stage;await page.mouse.move(b.x+80,b.y+100);await page.mouse.wheel(76,48);await settle();await capture("panned");const c=(await canvas()).cards.find(c=>c.noteId==="v08-spaced");await page.mouse.click(c.box.x+c.box.width/2,c.box.y+c.box.height/2);await settle();await capture("selected");
 await page.getByRole("button",{name:"開啟原筆記",exact:true}).click();await expect(editor()).toContainText("讓遺忘成為");await capture("source");await page.setViewportSize({width:390,height:400});await settle();await capture("source-resized");
 await page.goBack();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await capture("back-visible");await settle();await capture("back-settled");await snap("manual-return");

}catch(e){checks.push({name:"replay completes",passed:false,detail:e.stack});if(page)await snap("failure").catch(()=>{});}
finally{if(browser)await browser.close();child.kill("SIGTERM");await Promise.race([new Promise(r=>child.once("exit",r)),new Promise(r=>setTimeout(r,4000))]);if(child.exitCode===null)child.kill("SIGKILL");await writeFile(join(data,"fixture.log"),log);}
await writeFile(join(out,phase+"-results.json"),JSON.stringify({phase,dist,checks,observations,errors},null,2)+"\n");
console.log(JSON.stringify({phase,passed:checks.filter(c=>c.passed).length,total:checks.length,failed:checks.filter(c=>!c.passed),errors},null,2));
if(phase==="after"&&checks.some(c=>!c.passed))process.exitCode=1;
