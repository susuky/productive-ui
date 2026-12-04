import {spawn} from "node:child_process";
import {mkdtemp, mkdir, readFile, writeFile} from "node:fs/promises";
import {join, dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createRequire} from "node:module";
import {measureWorkspace} from "./skill-input/scripts/measure-workspace.mjs";
import {auditInterface} from "./skill-input/scripts/audit-interface.mjs";
const require=createRequire("/home/nvidia/ping/kanso/package.json");
const {chromium,expect}=require("@playwright/test");
const out=dirname(fileURLToPath(import.meta.url)),phase=process.argv[2]||"before",dist=process.argv[3]||"/tmp/kanso-v08/dist-iteration11-before";
const data=await mkdtemp("/tmp/kanso-v08/iteration11-"+phase+"-"),base="http://127.0.0.1:4396";
const child=spawn(process.execPath,[join(out,"fixture.mjs")],{env:{...process.env,KANSO_V08_DIST:dist,KANSO_V08_DATA:data,KANSO_V08_PORT:"4396",KANSO_V08_PREVIEW:"4397"},stdio:["ignore","pipe","pipe"]});
let log="",browser,page;child.stdout.on("data",b=>log+=b);child.stderr.on("data",b=>log+=b);
const checks=[],observations=[],errors=[];
const check=(name,passed,detail)=>checks.push({name,passed,...(detail===undefined?{}:{detail})});
const near=(a,b,eps=1)=>Math.abs(a-b)<=eps;
const settle=async()=>{await page.waitForTimeout(500);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
const snap=async name=>{await settle();await page.screenshot({path:join(out,"evidence",phase+"-"+name+".png")});};
const editor=()=>page.getByRole("textbox",{name:"筆記內容",exact:true});
const canvas=async()=>page.locator(".excalidraw").evaluate(el=>{
 let fiber=el[Object.keys(el).find(k=>k.startsWith("__reactFiber$"))];
 while(fiber){const app=fiber.stateNode;if(app?.state?.zoom&&app.scene?.getNonDeletedElements){
 const s=app.state,z=s.zoom.value,r=el.getBoundingClientRect(),items=app.scene.getNonDeletedElements();
 return{stage:{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom},zoom:z,center:{x:r.width/(2*z)-s.scrollX,y:r.height/(2*z)-s.scrollY},selected:Object.keys(s.selectedElementIds),
 cards:items.filter(c=>c.customData?.noteId&&!c.customData?.noteCardPart).map(c=>({id:c.id,noteId:c.customData.noteId,x:c.x,y:c.y,width:c.width,height:c.height,angle:c.angle,
 box:{x:(c.x+s.scrollX)*z+s.offsetLeft,y:(c.y+s.scrollY)*z+s.offsetTop,width:c.width*z,height:c.height*z},
 parts:items.filter(p=>p.customData?.noteCardId===c.id).map(p=>({id:p.id,part:p.customData.noteCardPart,text:p.text,originalText:p.originalText,fontSize:p.fontSize,lineHeight:p.lineHeight,height:p.height,width:p.width,x:p.x,y:p.y,paintedSize:p.fontSize*z,heading:p.customData.noteCardHeading}))})),
 scene:items,visibleProperties:[...el.querySelectorAll(".selected-shape-actions")].filter(x=>x.getBoundingClientRect().height>0&&getComputedStyle(x).visibility!=="hidden").map(x=>x.className)};
 }fiber=fiber.return;}return null;
});
const sectionMetrics=async id=>page.evaluate(id=>{
 const e=document.querySelector('.bn-editor [data-id="'+id+'"]'),w=document.querySelector(".note-workspace.kind-document"),r=e?.getBoundingClientRect(),s=getSelection(),c=s?.rangeCount?s.getRangeAt(0).getBoundingClientRect():null;
 return{block:{top:r?.top,bottom:r?.bottom},workspace:{top:w?.getBoundingClientRect().top,bottom:w?.getBoundingClientRect().bottom},scroll:w?.scrollTop,focus:document.activeElement?.getAttribute("contenteditable"),selectionId:s?.anchorNode?.parentElement?.closest("[data-id]")?.getAttribute("data-id"),caret:c?{top:c.top,bottom:c.bottom}:null,overflow:document.documentElement.scrollWidth-innerWidth};
},id);
const openOutline=async()=>{
 const direct=page.getByRole("button",{name:"章節",exact:true}),visible=await direct.isVisible();
 if(visible)await direct.click();else{await page.getByLabel("更多操作",{exact:true}).click();await page.getByRole("button",{name:"文件大綱",exact:true}).click();}
 await expect(page.getByRole("navigation",{name:"文件章節"})).toBeVisible();return visible?1:2;
};
const goSection=async title=>{
 const actions=await openOutline(),filter=page.getByRole("searchbox",{name:"尋找章節",exact:true});
 if(await filter.isVisible())await filter.fill(title);
 if(page.viewportSize().width<=760)await snap("outline-filter-"+page.viewportSize().width+"x"+page.viewportSize().height);
 await page.getByRole("button",{name:title,exact:true}).click();await settle();
 const panelRemains=await page.getByRole("complementary",{name:"文件大綱",exact:true}).isVisible();
 if(panelRemains&&page.viewportSize().width<=760){await page.getByRole("button",{name:"關閉面板",exact:true}).click();await settle();}
 return{actions:actions+1,panelRemains,filter:await filter.count()>0};
};
const insert=async title=>{await page.getByRole("button",{name:"插入筆記",exact:true}).click();const p=page.getByRole("combobox",{name:"搜尋要插入的筆記",exact:true});await p.fill(title);await p.press("Enter");await expect(page.getByRole("button",{name:"開啟原筆記",exact:true})).toBeVisible();await settle();};
const openCanvas=async()=>{await page.goto(base+"/?view=home");await page.locator('[data-desk-note="v11-canvas"]').click();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();};
const bounds=async selector=>page.locator(selector).first().evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,fontSize:s.fontSize,lineHeight:s.lineHeight,color:s.color,background:s.backgroundColor,position:s.position,transform:s.transform,whiteSpace:s.whiteSpace};});
try {
 await mkdir(join(out,"evidence"),{recursive:true});
 for(let i=0;i<120;i++){try{if(log.includes("KANSO_V11_FIXTURE")&&(await fetch(base+"/api/health")).ok)break;}catch{}if(child.exitCode!==null)throw Error("Fixture exited: "+log);await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});page=await context.newPage();page.setDefaultTimeout(12000);page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"/?view=home");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await snap("home-1440x900");
 await page.setViewportSize({width:320,height:568});await snap("home-320x568");
 observations.push({name:"featured-title",html:await page.locator('[data-desk-note="v11-attention"]').evaluate(e=>e.outerHTML),bounds:await bounds('[data-desk-note="v11-attention"]')});
 await page.setViewportSize({width:1440,height:900});await page.locator('[data-desk-note="v11-attention"]').click();await expect(editor()).toContainText("觀測 45");await expect(page.locator(".record-properties")).toBeVisible();await snap("note-top-1440x900");
 observations.push({name:"note-metadata",heading:await bounds(".document-heading"),properties:await bounds(".record-properties"),metadata:await bounds(".document-properties"),firstParagraph:await bounds('.bn-editor [data-id="attention-intro"]'),meter:await page.evaluate(measureWorkspace,{workspace:".note-workspace.kind-document",text:'.bn-editor [data-id="attention-intro"]'})});
 const direct=page.getByRole("button",{name:"雙向連結",exact:true});
 if(await direct.isVisible())await direct.click();else{await page.getByLabel("更多操作",{exact:true}).click();await snap("note-menu-1440x900");await page.getByRole("button",{name:"雙向連結",exact:true}).click();}
 const recommendation=page.locator(".ks-recommendation").filter({has:page.getByRole("button",{name:/閱讀清單/})});
 await expect(recommendation).toBeVisible();await recommendation.locator(".ks-recommendation-evidence > summary").click();await settle();await snap("related-evidence-1440x900");
 const text=await recommendation.locator(".ks-recommendation-evidence").innerText();
 observations.push({name:"related-evidence",text,sourceData:await (await fetch(base+"/api/notes/v11-db")).json(),suggestions:await (await fetch(base+"/api/graph/suggestions?note=v11-attention")).json()});
 check("related database evidence is readable without raw object serialization",!text.includes("[object Object]"),text);
 await page.getByRole("button",{name:"關閉面板",exact:true}).click();
 await openCanvas();await insert("潮汐觀測：把訊號放回脈絡");await insert("海岸資料的取樣策略");await page.getByRole("button",{name:"顯示全部內容",exact:true}).click();await settle();await snap("two-cards-1440x900");
 const selected=await canvas();observations.push({name:"selected-source-before-drawing",...selected});await writeFile(join(out,phase+"-canvas.json"),JSON.stringify({elements:selected.scene,appState:{},files:{}},null,2));
 await page.getByRole("button",{name:"展開繪圖工具",exact:true}).click();
 const timed=[],opened=Date.now();for(const due of [0,200,400,650]){await page.waitForTimeout(Math.max(0,due-(Date.now()-opened)));timed.push({elapsedMs:Date.now()-opened,panel:await bounds(".excalidraw .App-menu__left")});if(due===400)await page.screenshot({path:join(out,"evidence",phase+"-drawing-opening-400ms-1440x900.png")});}
 observations.push({name:"drawing-open-timing",timed});await snap("drawing-controls-1440x900");
 const props=page.locator(".excalidraw .App-menu__left");
 const inspect=await props.evaluate(el=>{
  const nodes=[];for(let e=el;e&&nodes.length<9;e=e.parentElement){const r=e.getBoundingClientRect(),s=getComputedStyle(e);nodes.push({tag:e.tagName,class:e.className,rect:r.toJSON(),position:s.position,left:s.left,top:s.top,width:s.width,maxWidth:s.maxWidth,transform:s.transform,translate:s.translate,margin:s.margin,padding:s.padding,display:s.display,overflow:s.overflow});}return nodes;
 });
 const stage=await bounds(".canvas-stage"),panel=await bounds(".excalidraw .App-menu__left");
 const radios=await props.locator("input[type=radio]").evaluateAll(inputs=>inputs.map(i=>{const e=i.closest("label")||i,r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{name:e.title||i.getAttribute("aria-label"),x:r.x,right:r.right,y:r.y,bottom:r.bottom,checked:i.checked,hit:!!hit&&e.contains(hit)};}));
 observations.push({name:"drawing-controls",stage,panel,ancestors:inspect,radios,meter:await page.evaluate(measureWorkspace,{workspace:".excalidraw .App-menu__left",records:"label"}),audit:await page.evaluate(auditInterface)});
 check("selected drawing panel stays within canvas left and right bounds",panel.x>=stage.x&&panel.right<=stage.right,{stage,panel});
 check("visible native radio centers are pointer reachable",radios.filter(r=>r.y>=panel.y&&r.bottom<=panel.bottom).every(r=>r.hit),radios.filter(r=>r.y>=panel.y&&r.bottom<=panel.bottom&&!r.hit));
 for (const title of ["虛線","小"]) {const radio=props.locator('label[title="'+title+'"] input[type=radio]');await radio.scrollIntoViewIfNeeded();await radio.focus();await radio.press(" ");check("Space selects native "+title+" radio",await radio.isChecked());}
 await page.setViewportSize({width:390,height:640});await snap("drawing-controls-390x640");await page.setViewportSize({width:320,height:568});await snap("drawing-controls-320x568");
 check("no browser runtime errors",errors.length===0,errors);
} catch(e) {errors.push(String(e.stack||e));await page?.screenshot({path:join(out,"evidence",phase+"-failure.png")}).catch(()=>{});}
finally {
 await writeFile(join(out,phase+"-results.json"),JSON.stringify({phase,dist,data,passed:checks.filter(c=>c.passed).length,total:checks.length,checks,observations,errors},null,2));
 await writeFile(join(out,phase+"-fixture.log"),log);
 await browser?.close();child.kill("SIGTERM");await new Promise(resolve=>child.once("exit",resolve));
 console.log(JSON.stringify({phase,passed:checks.filter(c=>c.passed).length,total:checks.length,failed:checks.filter(c=>!c.passed).map(c=>c.name),errors},null,2));if(errors.length)process.exitCode=1;
}
