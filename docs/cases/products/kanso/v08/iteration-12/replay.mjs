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
const startedAt=new Date().toISOString(),started=performance.now();
const reading=async()=>page.evaluate(()=>{
 const w=document.querySelector(".note-workspace.kind-document"),r=w?.getBoundingClientRect();
 if(!w||!r)return null;
 const samples=[30,80,140,220,330].filter(y=>y<r.height).map(y=>{
  const el=document.elementFromPoint(r.x+r.width/2,r.y+y)?.closest(".bn-block-outer");
  return {y:r.y+y,id:el?.getAttribute("data-id"),text:el?.textContent?.slice(0,110)};
 });
 const h=w.querySelector('[data-id="long-heading-35"]'),edit=[...w.querySelectorAll(".bn-block-outer")].find(e=>e.textContent?.startsWith("潮汐補記 12："));
 const box=e=>{if(!e)return null;const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom,height:b.height,id:e.getAttribute("data-id")};};
 return {scroll:w.scrollTop,viewport:{top:r.top,bottom:r.bottom,width:r.width,height:r.height},samples,heading35:box(h),edit:box(edit),savedScroll:localStorage.getItem("kanso-scroll-v12-attention"),savedAnchor:localStorage.getItem("kanso-scroll-v12-attention-block"),panelOpen:!!document.querySelector('[aria-label="文件大綱"]'),active:document.activeElement?.getAttribute("aria-label"),selectionId:getSelection()?.anchorNode?.parentElement?.closest("[data-id]")?.getAttribute("data-id")};
});
const toolbar=async()=>page.locator(".canvas-tools").evaluate(el=>[...el.querySelectorAll("button,summary")].filter(x=>x.getBoundingClientRect().height).map(x=>{const r=x.getBoundingClientRect();return {label:x.getAttribute("aria-label")||x.textContent.trim(),x:r.x,y:r.y,width:r.width,height:r.height,right:r.right};}));
const inside=(r,v)=>r&&r.top>=v.top-1&&r.bottom<=v.bottom+1;
const geometry=c=>({id:c.id,noteId:c.noteId,x:c.x,y:c.y,width:c.width,height:c.height,angle:c.angle});
try{
 await mkdir(join(out,"evidence"),{recursive:true});
 for(let i=0;i<120;i++){try{if(log.includes("KANSO_V12_FIXTURE")&&(await fetch(base+"/api/health")).ok)break;}catch{}if(child.exitCode!==null)throw Error("Fixture exited: "+log);await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});page=await context.newPage();page.setDefaultTimeout(12000);page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"/?view=home");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");
 await page.locator('[data-desk-note="v12-attention"]').click();await expect(editor()).toContainText("觀測 45");
 await openOutline();await page.getByRole("button",{name:"觀測 35：校正季節偏差",exact:true}).click();await settle();
 await page.getByRole("heading",{name:"觀測 35：校正季節偏差",exact:true}).click();await page.keyboard.press("End");await page.keyboard.press("Enter");await page.keyboard.type("潮汐補記 12：先比較相同時間窗，再比較測站差異。");
 await page.waitForTimeout(1000);
 const before=await reading();observations.push({name:"deep-edit-before-breadcrumb",...before});await snap("deep-edit-before-breadcrumb-1440x900");
 await page.getByRole("button",{name:"閱讀清單",exact:true}).click();await expect(page.locator(".database-editor").first()).toBeVisible();await snap("breadcrumb-reading-list-1440x900");
 observations.push({name:"saved-anchor-away",value:await page.evaluate(()=>({scroll:localStorage.getItem("kanso-scroll-v12-attention"),anchor:localStorage.getItem("kanso-scroll-v12-attention-block")}))});
 await page.getByRole("button",{name:"上一頁",exact:true}).click();await expect(editor()).toContainText("潮汐補記 12：");await page.waitForTimeout(700);
 const back=await reading();observations.push({name:"deep-edit-app-back",...back});await snap("deep-edit-app-back-1440x900");
 check("breadcrumb and app Back restore the edited chapter 35",inside(back.edit,back.viewport)&&inside(back.heading35,back.viewport),{before,back});
 await page.reload();await expect(editor()).toContainText("潮汐補記 12：");await settle();
 const reloaded=await reading();observations.push({name:"deep-edit-reload",...reloaded});await snap("deep-edit-reload-1440x900");check("reloaded note retains the edited chapter",inside(reloaded.edit,reloaded.viewport));
 await openCanvas();const emptyTools=await toolbar();observations.push({name:"canvas-toolbar-empty",controls:emptyTools});await snap("canvas-toolbar-empty-1440x900");
 await insert("潮汐觀測：把訊號放回脈絡");await insert("閱讀清單");
 const selectedTools=await toolbar();observations.push({name:"canvas-toolbar-selected",controls:selectedTools});await snap("canvas-toolbar-selected-1440x900");
 const deltas=["插入筆記","顯示全部內容","展開繪圖工具"].map(label=>({label,before:emptyTools.find(x=>x.label===label),after:selectedTools.find(x=>x.label===label)}));
 check("insert Fit and drawing remain in the same toolbar positions",deltas.every(x=>x.before&&x.after&&near(x.before.x,x.after.x)&&near(x.before.y,x.after.y)),deltas);
 let scene=await canvas(),db=scene.cards.find(c=>c.noteId==="v12-db");
 await page.mouse.move(db.box.x+db.box.width/2,db.box.y+db.box.height/2);await page.mouse.down();await page.mouse.move(db.box.x+db.box.width/2+145,db.box.y+db.box.height/2+112,{steps:12});await page.mouse.up();await settle();
 await page.getByRole("button",{name:"展開繪圖工具",exact:true}).click();await settle();await page.getByTitle("箭頭 — A 或 5",{exact:true}).click();
 scene=await canvas();const first=scene.cards.find(c=>c.noteId==="v12-attention");db=scene.cards.find(c=>c.noteId==="v12-db");
 const a={x:first.box.x+first.box.width+8,y:first.box.y+first.box.height/2},b={x:db.box.x-8,y:db.box.y+db.box.height/2};
 await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:14});await page.mouse.up();await page.keyboard.press("Escape");
 await page.mouse.dblclick((a.x+b.x)/2,(a.y+b.y)/2);await page.keyboard.type("整理依據");await page.keyboard.press("Escape");await page.waitForTimeout(700);
 await page.getByRole("button",{name:"收合繪圖工具",exact:true}).click();await page.getByRole("button",{name:"縮小",exact:true}).click();await page.getByRole("button",{name:"縮小",exact:true}).click();
 await page.mouse.move(930,300);await page.keyboard.down("Space");await page.mouse.down();await page.mouse.move(980,335,{steps:10});await page.mouse.up();await page.keyboard.up("Space");await settle();
 const manual=await canvas();observations.push({name:"canvas-manual-before-reload",...manual});await snap("canvas-manual-1440x900");await writeFile(join(out,phase+"-canvas.json"),JSON.stringify({elements:manual.scene},null,2)+"\n");
 await page.reload();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();const canvasReload=await canvas();
 check("native two-card arrow scene and manual camera survive reload",canvasReload.cards.length===2&&canvasReload.scene.some(e=>e.type==="arrow")&&canvasReload.scene.some(e=>e.text==="整理依據")&&near(canvasReload.zoom,manual.zoom,.001)&&near(canvasReload.center.x,manual.center.x)&&near(canvasReload.center.y,manual.center.y));
 for(const viewport of [{width:390,height:640},{width:320,height:568},{width:390,height:360}]){
  await page.setViewportSize(viewport);await settle();
  if(viewport.width===390&&viewport.height===640){await snap("canvas-manual-phone-390x640");observations.push({name:"canvas-manual-phone",...(await canvas())});}
  await page.getByRole("button",{name:"顯示全部內容",exact:true}).click();await settle();let fit=await canvas();await page.mouse.click(fit.stage.x+4,fit.stage.y+20);await settle();fit=await canvas();const fitToolbar=await toolbar();observations.push({name:"canvas-fit-"+viewport.width+"x"+viewport.height,...fit,toolbar:await toolbar(),meter:await page.evaluate(measureWorkspace,{workspace:".canvas-stage"})});await snap("canvas-fit-"+viewport.width+"x"+viewport.height);
  const card=fit.cards.find(c=>c.noteId==="v12-attention");await page.mouse.click(card.box.x+card.box.width/2,card.box.y+card.box.height/2);await settle();observations.push({name:"canvas-selected-"+viewport.width+"x"+viewport.height,...(await canvas()),toolbar:await toolbar()});await snap("canvas-selected-"+viewport.width+"x"+viewport.height);
  const selectedView=await canvas(),selectedToolbar=await toolbar();
  check("phone main controls stay fixed when selecting "+viewport.width+"x"+viewport.height,["插入筆記","顯示全部內容","展開繪圖工具"].every(label=>{const a=fitToolbar.find(x=>x.label===label),b=selectedToolbar.find(x=>x.label===label);return a&&b&&near(a.x,b.x)&&near(a.y,b.y);}));
  await page.getByRole("button",{name:"閱讀所選卡片",exact:true}).click();await settle();
  const read=await canvas(),focused=read.cards.find(c=>c.noteId==="v12-attention"),title=focused.parts.find(x=>x.part==="title"),lead=focused.parts.find(x=>x.part==="excerpt");
  const titleTop=focused.box.y+(title.y-focused.y)*read.zoom,leadTop=focused.box.y+(lead.y-focused.y)*read.zoom;
  observations.push({name:"canvas-reading-"+viewport.width+"x"+viewport.height,...read,titleTop,leadTop,toolbar:await toolbar()});await snap("canvas-reading-"+viewport.width+"x"+viewport.height);
  check("selected source is readable at "+viewport.width+"x"+viewport.height,title.paintedSize>=18&&lead.paintedSize>=14&&titleTop>=read.stage.y&&titleTop+title.height*read.zoom<=read.stage.bottom&&leadTop+lead.fontSize*read.zoom<=read.stage.bottom,{titlePx:title.paintedSize,excerptPx:lead.paintedSize,titleTop,leadTop});
  check("reading a card preserves actual scene geometry "+viewport.width+"x"+viewport.height,JSON.stringify(selectedView.cards.map(geometry))===JSON.stringify(read.cards.map(geometry)));
 }
 await page.setViewportSize({width:1440,height:900});await settle();
 const twoCardGeometry=(await canvas()).cards.map(geometry);
 await insert("學習之後，留下可以提問的筆記");await page.waitForTimeout(500);
 const three=await canvas();check("inserting a third real source preserves both existing cards",twoCardGeometry.every(g=>JSON.stringify(g)===JSON.stringify(geometry(three.cards.find(c=>c.id===g.id))))&&three.cards.length===3);
 await page.setViewportSize({width:320,height:568});await page.getByRole("button",{name:"顯示全部內容",exact:true}).click();await settle();
 const threeFit=await canvas();observations.push({name:"three-source-overview",...threeFit});await snap("three-source-overview-320x568");
 const third=threeFit.cards.find(c=>c.noteId==="v12-retrieval");await page.mouse.click(third.box.x+third.box.width/2,third.box.y+third.box.height/2);await page.getByRole("button",{name:"閱讀所選卡片",exact:true}).click();await settle();
 const readThird=await canvas(),thirdReading=readThird.cards.find(c=>c.noteId==="v12-retrieval");observations.push({name:"three-source-reading",...readThird});await snap("three-source-reading-320x568");
 check("the long third source title and summary are readable",thirdReading.parts.find(x=>x.part==="title").paintedSize>=18&&thirdReading.parts.find(x=>x.part==="excerpt").paintedSize>=14);
 await page.getByRole("button",{name:"開啟原筆記",exact:true}).click();await expect(editor()).toContainText("真正有用的筆記");
 await page.locator('.bn-editor [data-id="retrieval-intro"] .bn-inline-content').click();await page.keyboard.press("End");await page.keyboard.type(" 補記：保留測站時間窗。");await page.waitForTimeout(800);
 await page.reload();await expect(editor()).toContainText("補記：保留測站時間窗。");check("third source editing survives a fresh reload",true);await snap("third-source-edited-reloaded-320x568");
 await page.getByRole("button",{name:"返回潮汐研究地圖",exact:true}).click();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();
 const returned=await canvas();observations.push({name:"third-source-return",...returned});check("source return retains the explicit reading camera",near(returned.zoom,readThird.zoom,.001)&&near(returned.center.x,readThird.center.x)&&near(returned.center.y,readThird.center.y));
 check("source refresh keeps all card identities and geometry",JSON.stringify(returned.cards.map(geometry))===JSON.stringify(readThird.cards.map(geometry)));
 await expect.poll(async()=>JSON.stringify((await canvas()).cards.find(c=>c.noteId==="v12-retrieval").parts).includes("保留測站時間窗")).toBe(true);
 check("real source text refreshes its native card",true);await snap("third-source-return-320x568");
 await page.reload();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();const final=await canvas();
 check("three-card scene arrow and chosen camera survive reload",final.cards.length===3&&final.scene.some(e=>e.type==="arrow")&&final.scene.some(e=>e.text==="整理依據")&&near(final.zoom,returned.zoom,.001)&&near(final.center.x,returned.center.x)&&near(final.center.y,returned.center.y));
 observations.push({name:"final-toolbar-audit",audit:await page.evaluate(auditInterface,{root:".canvas-tools",minTextPx:12,targetPx:24}),overflow:await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)});
 check("no browser runtime errors",errors.length===0,errors);
}catch(e){errors.push(String(e.stack||e));await page?.screenshot({path:join(out,"evidence",phase+"-failure.png")}).catch(()=>{});}
finally{
 await writeFile(join(out,phase+"-results.json"),JSON.stringify({phase,dist,data,startedAt,elapsedMs:performance.now()-started,passed:checks.filter(c=>c.passed).length,total:checks.length,checks,observations,errors},null,2)+"\n");
 await writeFile(join(out,phase+"-fixture.log"),log);
 await browser?.close();child.kill("SIGTERM");if(child.exitCode===null)await new Promise(resolve=>child.once("exit",resolve));
 console.log(JSON.stringify({phase,passed:checks.filter(c=>c.passed).length,total:checks.length,failed:checks.filter(c=>!c.passed).map(c=>c.name),errors},null,2));if(errors.length||checks.some(c=>!c.passed))process.exitCode=1;
}
