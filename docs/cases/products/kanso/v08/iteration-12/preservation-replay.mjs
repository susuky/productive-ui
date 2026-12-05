import {spawn} from "node:child_process";
import {mkdtemp, mkdir, readFile, writeFile} from "node:fs/promises";
import {join, dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createRequire} from "node:module";
import {measureWorkspace} from "./skill-input/scripts/measure-workspace.mjs";
import {auditInterface} from "./skill-input/scripts/audit-interface.mjs";
const require=createRequire("/home/nvidia/ping/kanso/package.json");
const {chromium,expect}=require("@playwright/test");
const out=dirname(fileURLToPath(import.meta.url)),phase=process.argv[2]||"before",dist=process.argv[3]||"/tmp/kanso-v08/dist-iteration12-before";
const data=await mkdtemp("/tmp/kanso-v08/iteration12-"+phase+"-"),base="http://127.0.0.1:4396";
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
const openCanvas=async()=>{await page.goto(base+"/?view=home");await page.locator('[data-desk-note="v12-canvas"]').click();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();};
const bounds=async selector=>page.locator(selector).first().evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,fontSize:s.fontSize,lineHeight:s.lineHeight,color:s.color,background:s.backgroundColor,position:s.position,transform:s.transform,whiteSpace:s.whiteSpace};});
try {
 await mkdir(join(out,"evidence"),{recursive:true});
 for(let i=0;i<120;i++){try{if(log.includes("KANSO_V12_FIXTURE")&&(await fetch(base+"/api/health")).ok)break;}catch{}if(child.exitCode!==null)throw Error("Fixture exited: "+log);await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});page=await context.newPage();page.setDefaultTimeout(12000);page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"/?view=home");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await snap("home-1440x900");
 await page.setViewportSize({width:320,height:568});await snap("home-320x568");
 observations.push({name:"featured-title",html:await page.locator('[data-desk-note="v12-attention"]').evaluate(e=>e.outerHTML),bounds:await bounds('[data-desk-note="v12-attention"]')});
 check("featured title carries a visible opening affordance",await page.locator(".desk-feature-heading > svg").isVisible());
 await page.setViewportSize({width:1440,height:900});await page.locator('[data-desk-note="v12-attention"]').click();await expect(editor()).toContainText("觀測 45");await expect(page.locator(".record-properties, .record-property-toggle").first()).toBeVisible();await snap("note-top-1440x900");
 observations.push({name:"note-metadata",heading:await bounds(".document-heading"),properties:await page.locator(".record-properties").isVisible()?await bounds(".record-properties"):null,metadata:await bounds(".document-properties"),firstParagraph:await bounds('.bn-editor [data-id="attention-intro"]'),meter:await page.evaluate(measureWorkspace,{workspace:".note-workspace.kind-document",text:'.bn-editor [data-id="attention-intro"]'})});
 check("empty metadata uses the existing properties-row control",!await page.locator(".record-properties").isVisible()&&await page.getByRole("button",{name:"展開屬性",exact:true}).isVisible());
 const direct=page.getByRole("button",{name:"雙向連結",exact:true});
 if(await direct.isVisible())await direct.click();else{await page.getByLabel("更多操作",{exact:true}).click();await snap("note-menu-1440x900");observations.push({name:"note-menu-order",items:await page.locator(".document-menu > .popover-menu > button:visible").allTextContents()});check("backlinks is the first research action in the existing More menu",(await page.locator(".document-menu > .popover-menu > button:visible").first().innerText()).trim()==="雙向連結");await page.getByRole("button",{name:"雙向連結",exact:true}).click();}
 const recommendation=page.locator(".ks-recommendation").filter({has:page.getByRole("button",{name:/閱讀清單/})});
 await expect(recommendation).toBeVisible();await recommendation.locator(".ks-recommendation-evidence > summary").click();await settle();await snap("related-evidence-1440x900");
 const text=await recommendation.locator(".ks-recommendation-evidence").innerText();
 observations.push({name:"related-evidence",text,sourceData:await (await fetch(base+"/api/notes/v12-db")).json(),suggestions:await (await fetch(base+"/api/graph/suggestions?note=v12-attention")).json()});
 check("related database evidence is readable without raw object serialization",!text.includes("[object Object]"),text);
 check("database evidence keeps the relevant row and named field boundary",text.includes("名稱：潮汐觀測：把訊號放回脈絡\n進度：閱讀中")&&!text.includes("學習之後，留下可以提問的筆記"));
 await page.getByRole("button",{name:"關閉面板",exact:true}).click();
 await page.getByRole("button",{name:"展開屬性",exact:true}).click();await page.getByRole("button",{name:"編輯進度",exact:true}).click();await page.getByRole("group",{name:"進度選項",exact:true}).getByRole("button",{name:"待讀",exact:true}).click();
 await expect(page.getByRole("button",{name:"編輯進度",exact:true})).toContainText("待讀");await snap("progress-edited-1440x900");await page.reload();await expect(editor()).toContainText("觀測 45");await expect(page.getByRole("button",{name:"編輯進度",exact:true})).toContainText("待讀");
 const savedDatabase=await (await fetch(base+"/api/notes/v12-db")).json();check("empty property remains editable and saves a real database value",savedDatabase.content.rows.find(r=>r.id==="r1").status==="待讀",savedDatabase.content.rows.find(r=>r.id==="r1"));
 await goSection("觀測 35：校正季節偏差");await page.getByRole("button",{name:"關閉面板",exact:true}).click();await page.locator('.bn-editor [data-id="long-text-35"] p').click();await editor().press("End");await page.keyboard.insertText(" 本次實測：校正後保留測站與潮位的原始配對。");await page.waitForTimeout(1000);const beforeSource=await sectionMetrics("long-text-35");
 await page.getByLabel("更多操作",{exact:true}).click();await page.getByRole("button",{name:"雙向連結",exact:true}).click();await recommendation.locator(".ks-neighbor-note").click();await expect(page.locator(".structured-db")).toBeVisible();await page.goBack();await expect(editor()).toContainText("本次實測：校正後保留測站");await settle();const afterSource=await sectionMetrics("long-text-35");
 check("reading-list source return preserves the edited paragraph position",near(beforeSource.block.top,afterSource.block.top,3),{beforeSource,afterSource});await page.reload();await expect(editor()).toContainText("本次實測：校正後保留測站");await settle();check("real note editing is saved and retains its reading block after reload",near(afterSource.block.top,(await sectionMetrics("long-text-35")).block.top,3));await snap("note-source-return-1440x900");

 await openCanvas();await insert("潮汐觀測：把訊號放回脈絡");await insert("海岸資料的取樣策略");await page.getByRole("button",{name:"顯示全部內容",exact:true}).click();await settle();await snap("two-cards-1440x900");
 const selected=await canvas();observations.push({name:"selected-source-before-drawing",...selected});await writeFile(join(out,phase+"-canvas.json"),JSON.stringify({elements:selected.scene,appState:{},files:{}},null,2));
 await page.getByRole("button",{name:"展開繪圖工具",exact:true}).click();
 const timed=[],opened=Date.now();for(const due of [0,200,400,650]){await page.waitForTimeout(Math.max(0,due-(Date.now()-opened)));timed.push({elapsedMs:Date.now()-opened,panel:await bounds(".excalidraw .App-menu__left"),rightTools:await bounds(".layer-ui__wrapper__top-right")});if(due===400)await page.screenshot({path:join(out,"evidence",phase+"-drawing-opening-400ms-1440x900.png")});}
 check("drawing properties stay in the canvas from the opening frame",timed.every(t=>t.panel.x>=selected.stage.x&&t.panel.right<=selected.stage.right&&t.rightTools.x>=selected.stage.x&&t.rightTools.right<=selected.stage.right),timed);
 observations.push({name:"drawing-open-timing",timed});await snap("drawing-controls-1440x900");
 const props=page.locator(".excalidraw .App-menu__left");
 const inspect=await props.evaluate(el=>{
  const nodes=[];for(let e=el;e&&nodes.length<9;e=e.parentElement){const r=e.getBoundingClientRect(),s=getComputedStyle(e);nodes.push({tag:e.tagName,class:e.className,rect:r.toJSON(),position:s.position,left:s.left,top:s.top,width:s.width,maxWidth:s.maxWidth,transform:s.transform,translate:s.translate,margin:s.margin,padding:s.padding,display:s.display,overflow:s.overflow});}return nodes;
 });
 const stage=await bounds(".canvas-stage"),panel=await bounds(".excalidraw .App-menu__left");
 const radios=await props.locator("input[type=radio]").evaluateAll(inputs=>inputs.map(i=>{const e=i.closest("label")||i,r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{name:e.title||i.getAttribute("aria-label"),x:r.x,right:r.right,y:r.y,bottom:r.bottom,checked:i.checked,hit:!!hit&&e.contains(hit)};}));
 observations.push({name:"drawing-controls",stage,panel,ancestors:inspect,radios,meter:await page.evaluate(measureWorkspace,{workspace:".excalidraw .App-menu__left",records:"label"}),audit:await page.evaluate(auditInterface,{root:".excalidraw .App-menu__left",minTextPx:12,targetPx:24})});
 check("selected drawing panel stays within canvas left and right bounds",panel.x>=stage.x&&panel.right<=stage.right,{stage,panel});
 const openedScene=await canvas();check("opening drawing controls preserves selected source and exact card geometry",JSON.stringify(openedScene.selected)===JSON.stringify(selected.selected)&&selected.cards.every(c=>openedScene.cards.some(n=>n.id===c.id&&["x","y","width","height","angle"].every(k=>near(n[k],c[k],.001)))));
 observations.push({name:"drawing-accent",tokens:await page.locator(".excalidraw").evaluate(el=>({selection:getComputedStyle(el).getPropertyValue("--color-selection").trim(),accent:getComputedStyle(el).getPropertyValue("--accent").trim(),control:getComputedStyle(el).getPropertyValue("--color-on-primary-container").trim()}))});

 check("visible native radio centers are pointer reachable",radios.filter(r=>r.y>=panel.y&&r.bottom<=panel.bottom).every(r=>r.hit),radios.filter(r=>r.y>=panel.y&&r.bottom<=panel.bottom&&!r.hit));
 for (const title of ["虛線","小"]) {const radio=props.locator('label[title="'+title+'"] input[type=radio]');await radio.scrollIntoViewIfNeeded();await radio.focus();await radio.press(" ");check("Space selects native "+title+" radio",await radio.isChecked());}

 const dashed=props.locator('label[title="虛線"] input[type=radio]');await dashed.scrollIntoViewIfNeeded();await dashed.focus();await dashed.press("ArrowRight");check("ArrowRight selects the next native drawing choice",await props.locator('label[title="點線"] input[type=radio]').isChecked());
 await page.getByRole("button",{name:/縮小/}).first().click();await page.locator(".excalidraw").focus();await page.keyboard.down("Space");await page.mouse.move(stage.right-160,stage.y+150);await page.mouse.down();await page.mouse.move(stage.right-210,stage.y+185,{steps:5});await page.mouse.up();await page.keyboard.up("Space");await settle();const manual=await canvas();observations.push({name:"manual-camera",zoom:manual.zoom,center:manual.center});
 check("manual zoom and pan change the camera deliberately",manual.zoom<selected.zoom&&(!near(manual.center.x,selected.center.x)||!near(manual.center.y,selected.center.y)));
 await page.getByRole("button",{name:"開啟原筆記",exact:true}).click();await expect(editor()).toContainText("密集取樣");await page.locator('.bn-editor [data-id="cache-intro"] p').click();await editor().press("End");await page.keyboard.insertText(" 補記：沿岸測站使用相同取樣間隔。");await page.waitForTimeout(1000);await page.goBack();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();const returned=await canvas();
 check("source edit and return retain manual zoom and pan",near(manual.zoom,returned.zoom,.001)&&near(manual.center.x,returned.center.x)&&near(manual.center.y,returned.center.y),{manual:{zoom:manual.zoom,center:manual.center},returned:{zoom:returned.zoom,center:returned.center}});
 check("source edit refreshes readable text without moving or resizing cards",returned.cards.some(c=>c.parts.some(p=>p.originalText?.includes("沿岸測站使用相同取樣間隔")))&&manual.cards.every(c=>returned.cards.some(n=>n.id===c.id&&["x","y","width","height","angle"].every(k=>near(n[k],c[k],.001)))));
 if(await page.getByRole("button",{name:"展開繪圖工具",exact:true}).isVisible())await page.getByRole("button",{name:"展開繪圖工具",exact:true}).click();
 await page.locator(".excalidraw").focus();await page.keyboard.press("a");await page.mouse.move(stage.x+520,stage.y+145);await page.mouse.down();await page.mouse.move(stage.x+760,stage.y+145,{steps:6});await page.mouse.up();await page.keyboard.press("v");await page.waitForTimeout(1000);const drawn=await canvas(),arrows=drawn.scene.filter(e=>e.type==="arrow").map(e=>e.id);check("native arrow drawing adds a real saved scene element",arrows.length>0);await snap("drawing-saved-1440x900");
 await page.reload();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();const reloaded=await canvas();check("canvas reload preserves cards, arrow, and chosen camera",arrows.every(id=>reloaded.scene.some(e=>e.id===id))&&returned.cards.every(c=>reloaded.cards.some(n=>n.id===c.id))&&near(reloaded.zoom,returned.zoom,.001)&&near(reloaded.center.x,returned.center.x)&&near(reloaded.center.y,returned.center.y));
 await page.setViewportSize({width:390,height:640});await snap("drawing-controls-390x640");await page.setViewportSize({width:320,height:568});await snap("drawing-controls-320x568");const phone=await canvas();check("phone viewport preserves deliberate manual zoom",near(phone.zoom,manual.zoom,.001));await page.getByRole("button",{name:"顯示全部內容",exact:true}).click();await settle();const fit=await canvas();observations.push({name:"phone-fit-overview",...fit});check("explicit Fit all frames both source cards at 320px",fit.cards.every(c=>c.box.x>=fit.stage.x-1&&c.box.y>=fit.stage.y-1&&c.box.x+c.box.width<=fit.stage.right+1&&c.box.y+c.box.height<=fit.stage.bottom+1));await snap("canvas-fit-320x568");

 check("no browser runtime errors",errors.length===0,errors);
} catch(e) {errors.push(String(e.stack||e));await page?.screenshot({path:join(out,"evidence",phase+"-failure.png")}).catch(()=>{});}
finally {
 await writeFile(join(out,phase+"-results.json"),JSON.stringify({phase,dist,data,passed:checks.filter(c=>c.passed).length,total:checks.length,checks,observations,errors},null,2));
 await writeFile(join(out,phase+"-fixture.log"),log);
 await browser?.close();child.kill("SIGTERM");await new Promise(resolve=>child.once("exit",resolve));
 console.log(JSON.stringify({phase,passed:checks.filter(c=>c.passed).length,total:checks.length,failed:checks.filter(c=>!c.passed).map(c=>c.name),errors},null,2));if(errors.length||checks.some(c=>!c.passed))process.exitCode=1;
}
