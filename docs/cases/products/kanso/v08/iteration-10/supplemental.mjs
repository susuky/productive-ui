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
const {auditInterface}=await import("./skill-input/scripts/audit-interface.mjs");
const {measureWorkspace}=await import("./skill-input/scripts/measure-workspace.mjs");
try{
 await mkdir(join(out,"evidence"),{recursive:true});
 for(let i=0;i<120;i++){try{if(log.includes("KANSO_V10_FIXTURE")&&(await fetch(base+"/api/health")).ok)break;}catch{}if(child.exitCode!==null)throw Error("Fixture exited: "+log);await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});page=await context.newPage();page.setDefaultTimeout(12000);page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"/?view=home");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await snap("sidebar-empty-1440x900");
 const sidebar=await page.locator(".sidebar").evaluate(el=>({headings:[...el.querySelectorAll(".tree-virtual-heading")].map(x=>({text:x.textContent.trim(),height:x.getBoundingClientRect().height,top:x.getBoundingClientRect().top})),tagsExpanded:el.querySelector(".tag-disclosure")?.getAttribute("aria-expanded"),tagButtons:[...el.querySelectorAll(".tags-nav button")].map(x=>x.textContent.trim()),treeHeight:el.querySelector(".tree-window")?.getBoundingClientRect().height}));
 observations.push({name:"sidebar",...sidebar});check("empty shortcut heading does not spend a permanent row",!sidebar.headings.some(h=>h.text==="捷徑"));check("tag list starts collapsed while its disclosure stays visible",sidebar.tagsExpanded==="false"&&await page.locator(".sidebar .tag-disclosure").isVisible());
 await page.getByRole("button",{name:"新增捷徑",exact:true}).click();await page.getByRole("textbox",{name:"搜尋捷徑目標"}).fill("海岸資料");await page.getByRole("option",{name:/海岸資料的取樣策略/}).click();await page.getByRole("dialog",{name:"新增捷徑"}).getByRole("button",{name:"新增",exact:true}).click();await settle();await page.reload();await expect(page.getByRole("button",{name:"捷徑操作 海岸資料的取樣策略",exact:true})).toBeVisible();check("shortcut creation survives reload with its normal heading and actions",true);
 await page.getByRole("button",{name:"捷徑操作 海岸資料的取樣策略",exact:true}).click();await page.getByRole("menuitem",{name:"移除捷徑",exact:true}).click();await settle();check("removing the last shortcut restores the compact empty state",await page.getByRole("button",{name:"新增捷徑",exact:true}).isVisible()&&!await page.getByRole("button",{name:"捷徑操作 海岸資料的取樣策略",exact:true}).count());
 if(await page.locator(".sidebar .tag-disclosure").getAttribute("aria-expanded")==="false")await page.locator(".sidebar .tag-disclosure").click();
 await page.locator(".sidebar .tags-nav").getByRole("button",{name:"研究筆記",exact:true}).click();await settle();await page.reload();await settle();check("tag navigation and explicit expansion survive reload",await page.locator(".sidebar .tag-disclosure").getAttribute("aria-expanded")==="true"&&await page.locator(".sidebar .tags-nav button.active").innerText()==="研究筆記");
 await page.goto(base+"/?view=home");await page.locator('[data-desk-note="v10-attention"]').click();await expect(editor()).toContainText("觀測 45");await page.getByLabel("更多操作",{exact:true}).click();await page.getByRole("button",{name:"在圖譜中查看",exact:true}).click();await expect(page.getByRole("status",{name:"圖譜統計",exact:true})).toContainText("2 篇");await settle();await snap("graph-two-nodes-1440x900");
 const graphMeasure=async()=>page.locator(".ks-graph").evaluate(el=>{const box=x=>{const r=x.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}};return{stage:box(el.querySelector(".graph-stage")),canvas:box(el.querySelector(".react-flow")),neighbors:box(el.querySelector(".ks-graph-neighbors")),expanded:el.querySelector(".ks-graph-neighbor-heading").getAttribute("aria-expanded"),transform:el.querySelector(".react-flow__viewport").style.transform};});
 const g=await graphMeasure();observations.push({name:"small-graph",...g,meter:await page.evaluate(measureWorkspace,{workspace:".ks-graph .react-flow",records:".react-flow__node",text:".ks-graph-open span"})});check("small graph gives the canvas at least 90% of stage width",g.canvas.width/g.stage.width>=.9,g);
 const head=page.locator(".ks-graph-neighbor-heading");if(await head.getAttribute("aria-expanded")==="false")await head.click();await expect(page.locator(".ks-neighbor-list")).toBeVisible();check("the existing graph header still opens its full neighbor controls",true);await snap("graph-expanded-1440x900");await head.click();await settle();check("the graph header collapses without losing its entry",await head.isVisible()&&await head.getAttribute("aria-expanded")==="false");
 await page.locator(".react-flow__controls-zoomin").click();await settle();const graphChosen=(await graphMeasure()).transform;await page.reload();await expect(page.getByRole("status",{name:"圖譜統計",exact:true})).toContainText("2 篇");await settle();check("graph zoom and chosen collapse survive reload",(await graphMeasure()).transform===graphChosen&&await page.locator(".ks-graph-neighbor-heading").getAttribute("aria-expanded")==="false");
 await page.getByRole("combobox",{name:"圖譜範圍",exact:true}).selectOption({label:"附近兩層"});await expect(page.getByRole("status",{name:"圖譜統計",exact:true})).toContainText("3 篇");check("second-layer exploration retains all three notes",true);
 for(const v of [{width:390,height:640},{width:320,height:568}]){await page.setViewportSize(v);await settle();await snap("graph-mobile-"+v.width+"x"+v.height);await page.getByLabel("篩選圖譜",{exact:true}).click();check("graph controls remain reachable at "+v.width+"px",await page.getByRole("combobox",{name:"圖譜範圍",exact:true}).isVisible()&&await page.locator(".ks-graph-neighbor-heading").isVisible()&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.getByLabel("篩選圖譜",{exact:true}).click();}
 await page.setViewportSize({width:1440,height:900});await openCanvas();await insert("海岸資料的取樣策略");await page.getByRole("button",{name:"展開繪圖工具",exact:true}).click();await settle();await snap("drawing-radios-1440x900");
 const cdp=await context.newCDPSession(page);const ax=await cdp.send("Accessibility.getFullAXTree");const radios=ax.nodes.filter(n=>!n.ignored&&n.role?.value==="radio").map(n=>({name:n.name?.value||"",backendDOMNodeId:n.backendDOMNodeId,checked:n.properties?.find(p=>p.name==="checked")?.value.value}));await cdp.detach();
 const radioDom=await page.locator('.excalidraw input[type="radio"]').evaluateAll(items=>items.map(el=>({name:el.name,value:el.value,ariaLabel:el.getAttribute("aria-label"),label:el.closest("label")?.outerHTML,fieldset:el.closest("fieldset")?.textContent.slice(0,140)})));
 observations.push({name:"drawing-radios",radios,dom:radioDom,audit:await page.evaluate(auditInterface,{root:".canvas-editor .selected-shape-actions",minTextPx:12,targetPx:24})});check("every published drawing radio has an accessible name",radios.length>0&&radios.every(r=>r.name.trim()),radios);
 const dashed=page.locator('.selected-shape-actions label[title="虛線"] input[type="radio"]');await dashed.focus();await dashed.press("Space");check("drawing style radio works by keyboard",await dashed.isChecked());
 const small=page.locator('.selected-shape-actions label[title="小"] input[type="radio"]');await small.focus();await small.press("Space");check("font-size radio works by keyboard",await small.isChecked());
 const chosenStyle=await canvas();await page.getByRole("button",{name:"收合繪圖工具",exact:true}).click();await page.reload();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();const savedStyle=await canvas();check("native style choices survive reload",chosenStyle.scene.filter(e=>e.customData?.noteId).every(e=>savedStyle.scene.some(n=>n.id===e.id&&n.strokeStyle===e.strokeStyle))&&chosenStyle.cards.every(c=>c.parts.every(p=>savedStyle.cards.some(n=>n.id===c.id&&n.parts.some(q=>q.id===p.id&&q.fontSize===p.fontSize)))));
 check("browser has no runtime errors",errors.length===0,errors);
}catch(e){errors.push(String(e.stack||e));await page?.screenshot({path:join(out,"evidence",phase+"-failure.png")}).catch(()=>{});}
finally{
 await writeFile(join(out,phase+"-results.json"),JSON.stringify({phase,dist,data,passed:checks.filter(c=>c.passed).length,total:checks.length,checks,observations,errors},null,2));
 await writeFile(join(out,phase+"-fixture.log"),log);await browser?.close();child.kill("SIGTERM");await new Promise(resolve=>child.once("exit",resolve));
 console.log(JSON.stringify({phase,passed:checks.filter(c=>c.passed).length,total:checks.length,failed:checks.filter(c=>!c.passed).map(c=>c.name),errors},null,2));if(errors.length)process.exitCode=1;
}
