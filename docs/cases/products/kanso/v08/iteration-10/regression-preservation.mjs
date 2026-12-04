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
const child=spawn(process.execPath,[join(out,"regression-fixture.mjs")],{env:{...process.env,KANSO_V08_DIST:dist,KANSO_V08_DATA:data,KANSO_V08_PORT:"4378",KANSO_V08_PREVIEW:"4379"},stdio:["ignore","pipe","pipe"]});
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

 await page.setViewportSize({width:390,height:640});
 const caret=()=>page.evaluate(()=>{const s=getSelection(),r=s?.rangeCount?s.getRangeAt(0).getBoundingClientRect():null;return{anchorText:s?.anchorNode?.textContent,anchorOffset:s?.anchorOffset,focusText:s?.focusNode?.textContent,focusOffset:s?.focusOffset,selected:s?.toString(),rect:r?{y:r.y,bottom:r.bottom,height:r.height}:null};});
 const same=(a,b)=>a.anchorText===b.anchorText&&a.anchorOffset===b.anchorOffset&&a.focusText===b.focusText&&a.focusOffset===b.focusOffset&&a.selected===b.selected;
 const visible=c=>c.rect?.height>0&&c.rect.y>=106&&c.rect.bottom<=360;
 const line=()=>page.evaluate(()=>{const s=document.querySelector(".note-workspace.kind-document"),edge=s.getBoundingClientRect().top+65,blocks=[...s.querySelector(".bn-editor > .bn-block-group").children],b=blocks.find(e=>e.getBoundingClientRect().bottom>edge);return{id:b?.getAttribute("data-id"),top:b?.getBoundingClientRect().top,scroll:s.scrollTop};});
 for(const width of [390,320]){
  await page.setViewportSize({width,height:640});await page.goto(base+"/?note=v08-attention");await expect(editor()).toContainText("研究筆記 45");await editor().focus();await page.keyboard.press("Control+End");await page.keyboard.insertText(" Selection stays on the same words.");await settle();const text=await editor().innerText(),before=await caret();
  await page.setViewportSize({width,height:360});await settle();const shrunk=await caret();check(width+" exact caret and text survive height reduction",same(before,shrunk)&&await editor().innerText()===text,{before,after:shrunk});check(width+" collapsed caret remains visible",visible(shrunk),shrunk);await snap("caret-"+width);
  await page.setViewportSize({width,height:640});await page.keyboard.press("Control+End");await page.keyboard.down("Shift");for(let i=0;i<12;i++)await page.keyboard.press("ArrowLeft");await page.keyboard.up("Shift");const selected=await caret();await page.setViewportSize({width,height:360});await settle();const selectedAfter=await caret();check(width+" noncollapsed selection stays exact and visible",same(selected,selectedAfter)&&selectedAfter.selected.length===12&&visible(selectedAfter),{before:selected,after:selectedAfter});
  await page.setViewportSize({width,height:640});await page.keyboard.press("Control+End");await page.mouse.move(width/2,280);await page.mouse.wheel(0,-520);await settle();const reading=await line(),offscreen=await caret();await page.setViewportSize({width,height:360});await settle();const readingAfter=await line(),offscreenAfter=await caret();check(width+" manual reading keeps the same visible block and line",reading.id===readingAfter.id&&near(reading.top,readingAfter.top,2),{before:reading,after:readingAfter});check(width+" manual reading does not pull offscreen caret back",same(offscreen,offscreenAfter)&&!visible(offscreenAfter));await snap("manual-reading-"+width);
  await page.setViewportSize({width,height:640});await page.keyboard.press("Control+End");await settle();const widthBefore=await caret();await page.setViewportSize({width:width===390?320:390,height:360});await settle();const widthAfter=await caret();check(width+" width and height change keep exact visible caret",same(widthBefore,widthAfter)&&visible(widthAfter),{before:widthBefore,after:widthAfter});
 }
 await page.setViewportSize({width:390,height:640});await openCanvas();await insert("快取不是越多越好");let a=await canvas();await page.mouse.move(a.stage.x+a.stage.width/2,a.stage.y+a.stage.height/2);await page.keyboard.down("Control");await page.mouse.wheel(0,65);await page.keyboard.up("Control");await settle();const zoomed=await canvas();check("manual zoom is an actual changed user camera",zoomed.zoom<a.zoom&&await page.evaluate(()=>JSON.parse(localStorage.getItem("kanso-canvas-view-v08-canvas")).manual));
 await insert("間隔練習的設計");let b=await canvas();check("inserting into a manual camera retains its chosen zoom",near(zoomed.zoom,b.zoom,.001),{before:zoomed.zoom,after:b.zoom});check("manual insertion retains original card geometry",zoomed.cards.every(c=>b.cards.some(n=>n.id===c.id&&near(n.x,c.x,.01)&&near(n.y,c.y,.01)&&near(n.width,c.width,.01)&&near(n.height,c.height,.01))));await snap("manual-second-insert");
 await page.reload();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();let reloaded=await canvas();check("manual insertion reload retains both cards and camera",reloaded.cards.length===2&&near(reloaded.zoom,b.zoom,.001)&&near(reloaded.center.x,b.center.x)&&near(reloaded.center.y,b.center.y),{before:b.center,after:reloaded.center});
 let selected=reloaded.cards.find(c=>c.noteId==="v08-spaced");await page.mouse.click(selected.box.x+selected.box.width/2,selected.box.y+selected.box.height/2);await page.getByRole("button",{name:"開啟原筆記",exact:true}).click();await expect(editor()).toContainText("讓遺忘成為");await page.reload();await expect(editor()).toContainText("讓遺忘成為");await page.setViewportSize({width:320,height:568});await page.locator(".mobile-back").click();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();const returned=await canvas();check("two-card source reload and app Back preserve source canvas",new URL(page.url()).searchParams.get("note")==="v08-canvas"&&returned.cards.length===2);check("manual camera survives two-card source reload and resized app Back",near(returned.zoom,reloaded.zoom,.001)&&near(returned.center.x,reloaded.center.x)&&near(returned.center.y,reloaded.center.y),{before:reloaded.center,after:returned.center,zoomBefore:reloaded.zoom,zoomAfter:returned.zoom});await snap("manual-two-card-source-return");
 await page.getByRole("button",{name:"顯示全部內容",exact:true}).click();await settle();const fitted=await canvas();check("explicit Fit all recovers the complete scene after manual source return",fitted.cards.every(c=>c.fullyVisible));check("runtime remains clean",errors.length===0,errors);

}catch(e){checks.push({name:"replay completes",passed:false,detail:e.stack});if(page)await snap("failure").catch(()=>{});}
finally{if(browser)await browser.close();child.kill("SIGTERM");await Promise.race([new Promise(r=>child.once("exit",r)),new Promise(r=>setTimeout(r,4000))]);if(child.exitCode===null)child.kill("SIGKILL");await writeFile(join(data,"fixture.log"),log);}
await writeFile(join(out,phase+"-results.json"),JSON.stringify({phase,dist,checks,observations,errors},null,2)+"\n");
console.log(JSON.stringify({phase,passed:checks.filter(c=>c.passed).length,total:checks.length,failed:checks.filter(c=>!c.passed),errors},null,2));
if(checks.some(c=>!c.passed))process.exitCode=1;
