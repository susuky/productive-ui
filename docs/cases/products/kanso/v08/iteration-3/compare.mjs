import {chromium,expect} from "/home/nvidia/ping/kanso/node_modules/@playwright/test/index.mjs";
import {writeFile,readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {dirname,join} from "node:path";
const out=dirname(fileURLToPath(import.meta.url));const browser=await chromium.launch({headless:true});const records=process.env.AFTER_ONLY?JSON.parse(await readFile(join(out,"comparison.json"),"utf8")).records.filter(r=>r.phase==="before"):[];
const phases=process.env.AFTER_ONLY?[["after","http://127.0.0.1:5203"]]:[["before","http://127.0.0.1:5201"],["after","http://127.0.0.1:5203"]];
try {for(const [phase,base] of phases){
 const context=await browser.newContext({viewport:{width:1440,height:960},locale:"zh-TW",timezoneId:"Asia/Taipei",serviceWorkers:"block"});const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));await page.clock.setFixedTime(new Date("2026-12-04T12:00:00Z"));
 const shot=async name=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:join(out,phase+"-"+name+".png")});};
 await page.goto(base+"/?view=home");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await shot("home-desktop");const title=await page.locator(".desk-feature-open h2").evaluate(el=>({text:el.textContent,width:el.clientWidth,height:el.clientHeight,font:getComputedStyle(el).fontSize,lineHeight:getComputedStyle(el).lineHeight}));
 await page.setViewportSize({width:320,height:568});await shot("home-phone");
 await page.setViewportSize({width:1440,height:960});await page.goto(base+"/?note=v08-spaced");await expect(page.getByLabel("筆記標題",{exact:true})).toBeVisible();await expect(page.locator(".note-primary .bn-editor")).toBeVisible();await shot("tags-desktop");const tags=await page.getByLabel("筆記標籤",{exact:true}).evaluate(el=>({value:el.value,width:el.clientWidth,scrollWidth:el.scrollWidth,clipped:el.scrollWidth>el.clientWidth}));
 await page.goto(base+"/?note=v08-canvas");await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await page.waitForTimeout(650);await shot("canvas-desktop");
 const canvas=await page.locator(".excalidraw").evaluate(element=>{let fiber=element[Object.keys(element).find(key=>key.startsWith("__reactFiber$"))];while(fiber){const app=fiber.stateNode;if(app?.state?.zoom&&app.scene?.getNonDeletedElements){return{zoom:app.state.zoom.value,elements:app.scene.getNonDeletedElements().filter(e=>e.customData?.noteId||e.customData?.noteCardId).map(e=>({id:e.id,type:e.type,x:e.x,y:e.y,width:e.width,height:e.height,text:e.originalText,customData:e.customData,fontSize:e.fontSize}))};}fiber=fiber.return;}throw Error("Canvas scene unavailable");});
 records.push({phase,base,title,tags,canvas,pageErrors:errors});await context.close();
}} finally {await browser.close();}
await writeFile(join(out,"comparison.json"),JSON.stringify({method:"Same synthetic backend and source notes, same clock/locale/viewports; before captured before opening the changed canvas renderer.",records},null,2)+"\n");console.log(JSON.stringify(records.map(({canvas,...r})=>({...r,canvasCards:canvas.elements.filter(e=>e.customData?.noteId).map(({width,height})=>({width,height})),paragraphs:canvas.elements.filter(e=>e.customData?.noteCardPart==='excerpt').map(e=>e.text)}))));
