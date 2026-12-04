import {spawn} from "node:child_process";
import {mkdtemp, mkdir, readFile, writeFile} from "node:fs/promises";
import {join, dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createRequire} from "node:module";
const require=createRequire("/home/nvidia/ping/kanso/package.json");
const {chromium,expect}=require("@playwright/test");
const out=dirname(fileURLToPath(import.meta.url)),phase=process.argv[2]||"before",dist=process.argv[3]||"/tmp/kanso-v08/dist-iteration9";
const data=await mkdtemp("/tmp/kanso-v08/iteration10-"+phase+"-"),base="http://127.0.0.1:4386";
const child=spawn(process.execPath,[join(out,"fixture.mjs")],{env:{...process.env,KANSO_V08_DIST:dist,KANSO_V08_DATA:data,KANSO_V08_PORT:"4386",KANSO_V08_PREVIEW:"4387",KANSO_V10_CANVAS:join(out,"baseline-canvas.json")},stdio:["ignore","pipe","pipe"]});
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
 await page.getByRole("button",{name:title,exact:true}).click();await settle();
 const panelRemains=await page.getByRole("complementary",{name:"文件大綱",exact:true}).isVisible();
 if(panelRemains&&page.viewportSize().width<=760){await page.getByRole("button",{name:"關閉面板",exact:true}).click();await settle();}
 return{actions:actions+1,panelRemains,filter:await filter.count()>0};
};
const insert=async title=>{await page.getByRole("button",{name:"插入筆記",exact:true}).click();const p=page.getByRole("combobox",{name:"搜尋要插入的筆記",exact:true});await p.fill(title);await p.press("Enter");await expect(page.getByRole("button",{name:"開啟原筆記",exact:true})).toBeVisible();await settle();};
const openCanvas=async()=>{await page.goto(base+"/?view=home");await page.locator('[data-desk-note="v10-canvas"]').click();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();};
const baseline=JSON.parse(await readFile(join(out,"baseline-canvas.json"),"utf8"));
const baseCards=baseline.elements.filter(c=>c.type==="rectangle"&&c.customData?.noteId);
try{
 await mkdir(join(out,"evidence"),{recursive:true});
 for(let i=0;i<120;i++){try{if(log.includes("KANSO_V10_FIXTURE")&&(await fetch(base+"/api/health")).ok)break;}catch{}if(child.exitCode!==null)throw Error("Fixture exited: "+log);await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});page=await context.newPage();page.setDefaultTimeout(12000);page.on("pageerror",e=>errors.push(e.message));
 await openCanvas();await page.waitForTimeout(1200);const migrated=await canvas();observations.push({name:"existing-card-upgrade",...migrated});await snap("existing-cards-1440x900");
 check("upgrade preserves every pre-existing native element ID",baseline.elements.every(e=>migrated.scene.some(n=>n.id===e.id&&!n.isDeleted)));
 check("upgrade preserves card positions, width, height, and angle",baseCards.every(c=>migrated.cards.some(n=>n.id===c.id&&["x","y","width","height","angle"].every(k=>near(n[k],c[k],.001)))));
 check("upgrade retains the complete original source text",baseline.elements.filter(e=>e.type==="text").every(e=>migrated.scene.some(n=>n.id===e.id&&n.originalText===e.originalText)));
 check("upgraded text remains inside each existing card",migrated.cards.every(c=>c.parts.every(p=>p.x>=c.x-1&&p.y>=c.y-1&&p.x+p.width<=c.x+c.width+1&&p.y+p.height<=c.y+c.height+1)),migrated.cards);
 await page.getByRole("button",{name:"展開繪圖工具",exact:true}).click();
 const second=migrated.cards[1];
 await page.mouse.click(second.box.x+second.box.width/2,second.box.y+second.box.height/2);await settle();await snap("resize-before");
 await page.mouse.move(second.box.x+second.box.width+4,second.box.y+second.box.height+4);await page.mouse.down();await page.mouse.move(second.box.x+second.box.width+64,second.box.y+second.box.height+48,{steps:12});await page.mouse.up();await settle();
 const resized=await canvas(),resizedCard=resized.cards.find(c=>c.id===second.id);observations.push({name:"actual-manual-resize",before:second,after:resizedCard});await snap("resize-after");
 check("native card resize actually changes its dimensions",Math.abs(resizedCard.width-second.width)>20&&Math.abs(resizedCard.height-second.height)>20,{before:second,after:resizedCard});
 check("resizing one card leaves its neighbour untouched",["x","y","width","height","angle"].every(k=>near(migrated.cards[0][k],resized.cards.find(c=>c.id===migrated.cards[0].id)[k],.001)));
 await page.getByRole("button",{name:/縮小/}).first().click();await settle();const chosen=await canvas();
 await page.getByRole("button",{name:"收合繪圖工具",exact:true}).click();await page.reload();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();const reopened=await canvas();observations.push({name:"manual-resize-reopen",...reopened});
 check("reopening preserves the exact manually resized card",reopened.cards.some(c=>c.id===second.id&&["x","y","width","height","angle"].every(k=>near(c[k],resizedCard[k],.001))));
 check("reopening preserves manually chosen zoom and center",near(chosen.zoom,reopened.zoom,.001)&&near(chosen.center.x,reopened.center.x)&&near(chosen.center.y,reopened.center.y));
 await snap("resized-reopened-1440x900");
 const selected=reopened.cards.find(c=>c.id===second.id);await page.mouse.click(selected.box.x+selected.box.width/2,selected.box.y+selected.box.height/2);await page.getByRole("button",{name:"開啟原筆記",exact:true}).click();await expect(editor()).toContainText("密集取樣");await editor().click();await editor().press("Control+Home");await page.keyboard.insertText("新增校正紀錄。");await page.waitForTimeout(1200);await page.goBack();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await page.waitForTimeout(1200);
 const refreshed=await canvas();observations.push({name:"source-update-after-resize",...refreshed});
 check("source edits refresh the summary while preserving manual geometry",refreshed.cards.some(c=>c.id===second.id&&c.parts.some(p=>p.originalText.includes("新增校正紀錄。"))&&["x","y","width","height","angle"].every(k=>near(c[k],resizedCard[k],.001))));
 check("source refresh preserves all original element IDs",baseline.elements.every(e=>refreshed.scene.some(n=>n.id===e.id&&!n.isDeleted)));
 check("refreshed text still fits the manually resized card",refreshed.cards.every(c=>c.parts.every(p=>p.x>=c.x-1&&p.y>=c.y-1&&p.x+p.width<=c.x+c.width+1&&p.y+p.height<=c.y+c.height+1)));
 await page.getByRole("button",{name:"展開繪圖工具",exact:true}).click();await page.locator(".excalidraw").focus();await page.keyboard.press("r");
 const stage=refreshed.stage,drawCount=refreshed.scene.filter(e=>e.type==="rectangle"&&!e.customData?.noteId).length;
 await page.mouse.move(stage.x+70,stage.y+75);await page.mouse.down();await page.mouse.move(stage.x+180,stage.y+145,{steps:10});await page.mouse.up();await page.keyboard.press("v");await settle();const drawn=await canvas();const drawing=drawn.scene.find(e=>e.type==="rectangle"&&!e.customData?.noteId);
 check("native rectangle drawing remains usable",drawn.scene.filter(e=>e.type==="rectangle"&&!e.customData?.noteId).length===drawCount+1);
 await snap("native-drawing-1440x900");await page.getByRole("button",{name:"收合繪圖工具",exact:true}).click();await page.reload();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await settle();
 check("native drawing survives reload",(await canvas()).scene.some(e=>e.id===drawing?.id&&!e.isDeleted));
 await page.setViewportSize({width:320,height:568});await page.getByRole("button",{name:"顯示全部內容",exact:true}).click();await settle();const narrow=await canvas();await snap("existing-cards-fit-320x568");
 check("explicit Fit all frames the resized sources at 320px",narrow.cards.every(c=>c.box.x>=narrow.stage.x-1&&c.box.y>=narrow.stage.y-1&&c.box.x+c.box.width<=narrow.stage.right+1&&c.box.y+c.box.height<=narrow.stage.bottom+1));
 check("all source relationships remain intact",baseCards.every(c=>narrow.cards.some(n=>n.id===c.id&&n.noteId===c.customData.noteId)));
 check("browser has no runtime errors",errors.length===0,errors);
}catch(e){errors.push(String(e.stack||e));await page?.screenshot({path:join(out,"evidence",phase+"-failure.png")}).catch(()=>{});}
finally{
 await writeFile(join(out,phase+"-results.json"),JSON.stringify({phase,dist,data,passed:checks.filter(c=>c.passed).length,total:checks.length,checks,observations,errors},null,2));
 await writeFile(join(out,phase+"-fixture.log"),log);
 await browser?.close();child.kill("SIGTERM");await new Promise(resolve=>child.once("exit",resolve));
 console.log(JSON.stringify({phase,passed:checks.filter(c=>c.passed).length,total:checks.length,failed:checks.filter(c=>!c.passed),errors},null,2));if(errors.length)process.exitCode=1;
}
