import {spawn} from "node:child_process";
import {mkdtemp, mkdir, readFile, writeFile} from "node:fs/promises";
import {join, dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createRequire} from "node:module";
const require=createRequire("/home/nvidia/ping/kanso/package.json");
const {chromium,expect}=require("@playwright/test");
const out=dirname(fileURLToPath(import.meta.url)),phase=process.argv[2]||"before",dist=process.argv[3]||"/tmp/kanso-v08/dist-iteration9";
const data=await mkdtemp("/tmp/kanso-v08/iteration10-"+phase+"-"),base="http://127.0.0.1:4386";
const child=spawn(process.execPath,[join(out,"fixture.mjs")],{env:{...process.env,KANSO_V08_DIST:dist,KANSO_V08_DATA:data,KANSO_V08_PORT:"4386",KANSO_V08_PREVIEW:"4387"},stdio:["ignore","pipe","pipe"]});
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
const openCanvas=async()=>{await page.goto(base+"/?view=home");await page.locator('[data-desk-note="v10-canvas"]').click();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();};
try{
 await mkdir(join(out,"evidence"),{recursive:true});
 for(let i=0;i<120;i++){try{if(log.includes("KANSO_V10_FIXTURE")&&(await fetch(base+"/api/health")).ok)break;}catch{}if(child.exitCode!==null)throw Error("Fixture exited: "+log);await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});page=await context.newPage();page.setDefaultTimeout(12000);page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"/?view=home");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await page.locator('[data-desk-note="v10-attention"]').click();await expect(editor()).toContainText("觀測 45");
 const initialContent=await editor().innerText();
 await snap("long-note-1440x900");check("long note exposes chapter entry in the existing toolbar",await page.getByRole("button",{name:"章節",exact:true}).isVisible());
 await openOutline();await snap("outline-1440x900");check("45-section outline offers a chapter search",await page.getByRole("searchbox",{name:"尋找章節",exact:true}).isVisible());
 const outlineSearch=page.getByRole("searchbox",{name:"尋找章節",exact:true});
 if(await outlineSearch.isVisible()){
  await outlineSearch.fill("沒有這個觀測章節");check("chapter search reports an empty result",await page.getByRole("status").filter({hasText:"沒有符合的章節"}).isVisible());
  await outlineSearch.fill("");await outlineSearch.press("ArrowDown");check("chapter search supports keyboard entry to its results",await page.getByRole("navigation",{name:"文件章節"}).locator("button").first().evaluate(e=>document.activeElement===e));
  await outlineSearch.fill("觀測 35");await outlineSearch.press("Enter");await settle();check("unique chapter search opens the real heading with Enter",(await sectionMetrics("long-heading-35")).selectionId==="long-heading-35");
 }else{check("chapter search reports an empty result",false);check("chapter search supports keyboard entry to its results",false);check("unique chapter search opens the real heading with Enter",false);}
 await page.getByRole("button",{name:"關閉面板",exact:true}).click();
 for(const viewport of [{width:390,height:640},{width:320,height:568},{width:390,height:360}]){
  await page.setViewportSize(viewport);await editor().press("Control+Home");await page.locator(".mobile-back").focus();await settle();await snap("long-note-"+viewport.width+"x"+viewport.height);
  const result=await goSection("觀測 35：校正季節偏差");await settle();const m=await sectionMetrics("long-heading-35");observations.push({name:"section-return",viewport,...result,...m});
  check("chapter 35 is revealed at "+viewport.width+"x"+viewport.height,m.block.top>=m.workspace.top-1&&m.block.top<m.workspace.bottom-30,m);
  check("chapter navigation returns focus to the actual heading at "+viewport.width+"x"+viewport.height,m.selectionId==="long-heading-35"&&m.focus==="true",m);
  check("chapter selection dismisses the phone panel at "+viewport.width+"x"+viewport.height,!result.panelRemains,result);
  check("toolbar has no horizontal overflow at "+viewport.width+"x"+viewport.height,m.overflow<=0,m.overflow);
  await snap("section-35-"+viewport.width+"x"+viewport.height);
 }
 check("opening and selecting chapters preserves document text",await editor().innerText()===initialContent);
 const target=page.locator('.bn-editor [data-id="long-text-35"] p');await target.click();await editor().press("End");await page.keyboard.insertText(" 本次實驗：固定潮位比較窗並記下校正讀數。");await settle();await snap("section-writing-390x360");
 const beforeReload=await sectionMetrics("long-text-35");check("typing at the chosen chapter keeps the caret visible",beforeReload.caret?.top>=beforeReload.workspace.top&&beforeReload.caret.bottom<=360,beforeReload);
 await page.waitForTimeout(1200);await page.reload();await expect(editor()).toContainText("本次實驗：固定潮位比較窗");await settle();
 const afterReload=await sectionMetrics("long-text-35");observations.push({name:"reading-position-reload",before:beforeReload,after:afterReload});
 check("chapter edit is saved and reload preserves its reading block",near(beforeReload.block.top,afterReload.block.top,2),{before:beforeReload.block,after:afterReload.block});await snap("section-reload-390x360");
 await page.goto(base+"/?view=home");await page.locator('[data-desk-note="v10-cache"]').click();await expect(editor()).toContainText("密集取樣");check("simple notes keep the extra chapter entry hidden",!await page.getByRole("button",{name:"章節",exact:true}).isVisible());
 await page.setViewportSize({width:1440,height:900});await openCanvas();await insert("潮汐觀測：把訊號放回脈絡");await insert("海岸資料的取樣策略");await page.getByRole("button",{name:"顯示全部內容",exact:true}).click();await settle();
 const desktop=await canvas();observations.push({name:"two-card-desktop",...desktop});await snap("canvas-two-cards-1440x900");
 check("card lead summary has at least 1.4 line height",desktop.cards.every(c=>c.parts.find(p=>p.part==="excerpt")?.lineHeight>=1.4),desktop.cards.map(c=>c.parts));
 check("card title stays clearly larger than section cues",desktop.cards.every(c=>c.parts.filter(p=>p.heading).every(h=>c.parts.find(p=>p.part==="title").fontSize/h.fontSize>=1.3)));
 if(phase==="before")await writeFile(join(out,"baseline-canvas.json"),JSON.stringify({elements:desktop.scene,appState:{},files:{}},null,2));
 const card=desktop.cards[1];await page.mouse.click(card.box.x+card.box.width/2,card.box.y+card.box.height/2);await settle();const selected=await canvas();await snap("canvas-selected-1440x900");
 check("source selection keeps drawing properties behind the existing drawing switch",selected.visibleProperties.length===0,selected.visibleProperties);
 await page.getByRole("button",{name:"展開繪圖工具",exact:true}).click();await settle();await snap("drawing-tools-1440x900");check("drawing switch restores native toolbar",await page.locator(".excalidraw .App-toolbar").isVisible());
 const zoom=page.getByTestId("zoom-out-button");if(await zoom.count())await zoom.click();else await page.getByRole("button",{name:/縮小/}).first().click();await settle();const chosen=await canvas();
 await page.getByRole("button",{name:"收合繪圖工具",exact:true}).click();await page.reload();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();const reloadCanvas=await canvas();
 check("manual zoom survives reload",near(chosen.zoom,reloadCanvas.zoom,.001),{before:chosen.zoom,after:reloadCanvas.zoom});
 const source=reloadCanvas.cards[1];await page.mouse.click(source.box.x+source.box.width/2,source.box.y+source.box.height/2);await page.getByRole("button",{name:"開啟原筆記",exact:true}).click();await expect(editor()).toContainText("密集取樣");
 await page.goBack();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();const returned=await canvas();check("source return preserves card identities and manual camera",reloadCanvas.cards.every(c=>returned.cards.some(n=>n.id===c.id))&&near(returned.zoom,reloadCanvas.zoom,.001)&&near(returned.center.x,reloadCanvas.center.x)&&near(returned.center.y,reloadCanvas.center.y));
 for(const viewport of [{width:390,height:640},{width:320,height:568}]){
  await page.setViewportSize(viewport);await settle();const manual=await canvas();check("chosen zoom persists at "+viewport.width+"px",near(manual.zoom,chosen.zoom,.001));await snap("canvas-manual-"+viewport.width+"x"+viewport.height);
 }
 for(const viewport of [{width:390,height:640},{width:320,height:568}]){
  await page.setViewportSize(viewport);await page.getByRole("button",{name:"顯示全部內容",exact:true}).click();await settle();const fit=await canvas();observations.push({name:"fit-all",viewport,...fit});check("Fit all frames both cards at "+viewport.width+"px",fit.cards.every(c=>c.box.x>=fit.stage.x-1&&c.box.y>=fit.stage.y-1&&c.box.x+c.box.width<=fit.stage.right+1&&c.box.y+c.box.height<=fit.stage.bottom+1));await snap("canvas-fit-"+viewport.width+"x"+viewport.height);
 }
 const beforeAdd=await canvas();await insert("測站校正與交叉比對");const afterAdd=await canvas();check("inserting a third source preserves existing card geometry",beforeAdd.cards.every(c=>afterAdd.cards.some(n=>n.id===c.id&&["x","y","width","height","angle"].every(k=>near(n[k],c[k],.001)))));await snap("canvas-third-card-320x568");
 check("canvas retains all source relationships",afterAdd.cards.length===3&&["v10-attention","v10-cache","v10-spaced"].every(id=>afterAdd.cards.some(c=>c.noteId===id)));
 check("browser has no runtime errors",errors.length===0,errors);
}catch(e){errors.push(String(e.stack||e));await page?.screenshot({path:join(out,"evidence",phase+"-failure.png")}).catch(()=>{});}
finally{
 await writeFile(join(out,phase+"-results.json"),JSON.stringify({phase,dist,data,passed:checks.filter(c=>c.passed).length,total:checks.length,checks,observations,errors},null,2));
 await writeFile(join(out,phase+"-fixture.log"),log);
 await browser?.close();child.kill("SIGTERM");await new Promise(resolve=>child.once("exit",resolve));
 console.log(JSON.stringify({phase,passed:checks.filter(c=>c.passed).length,total:checks.length,failed:checks.filter(c=>!c.passed).map(c=>c.name),errors},null,2));
 if(errors.length)process.exitCode=1;
}
