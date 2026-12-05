import assert from "node:assert/strict";
import {mkdtemp,mkdir,rm,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {chromium,expect} from "@playwright/test";
import {startKanso} from "../server/index.mjs";
delete process.env.KANSO_ACCESS_TOKEN;
const evidence=resolve(process.env.KANSO_EVIDENCE_DIR),phase=process.env.CANVAS_PHASE||"after";
await mkdir(evidence,{recursive:true});
const dir=await mkdtemp(join(tmpdir(),"kanso-camera-"));
const app=await startKanso({dataDir:dir,host:"127.0.0.1",port:0,previewPort:0,seed:false});
app.ctx.createNote({id:"camera-source",title:"Attention：讓資訊找到彼此",kind:"document",content:{blocks:[
{id:"camera-intro",type:"paragraph",content:"Query、Key 與 Value 把問題與脈絡連在一起。理解注意力，從一個可以親手算的例子開始。"},
{id:"camera-paragraph",type:"paragraph",content:"把問題和證據連在一起，留下下一次思考可以重新開始的地方。".repeat(4)}
]}});
app.ctx.createNote({id:"camera-canvas",title:"研究地圖",kind:"canvas",content:{elements:[],appState:{},files:{}}});
const browser=await chromium.launch(),context=await browser.newContext({viewport:{width:1440,height:960},locale:"zh-TW",serviceWorkers:"block"}),page=await context.newPage();
const errors=[],observations=[];page.on("pageerror",e=>errors.push(e.message));
const read=async()=>page.locator(".excalidraw").evaluate(element=>{
 let fiber=element[Object.keys(element).find(k=>k.startsWith("__reactFiber$"))];
 while(fiber){const app=fiber.stateNode;if(app?.state?.zoom&&app.scene?.getNonDeletedElements){
 const items=app.scene.getNonDeletedElements(),card=items.find(e=>e.customData?.noteId==="camera-source"&&!e.customData?.noteCardPart),s=app.state,z=s.zoom.value;
 if(!card)return null;const stage=element.getBoundingClientRect(),box={x:(card.x+s.scrollX)*z+s.offsetLeft,y:(card.y+s.scrollY)*z+s.offsetTop,width:card.width*z,height:card.height*z};
 return {viewport:{width:innerWidth,height:innerHeight},stage:{x:stage.x,y:stage.y,right:stage.right,bottom:stage.bottom,width:stage.width,height:stage.height},box,zoom:z,scrollX:s.scrollX,scrollY:s.scrollY,card:{id:card.id,x:card.x,y:card.y,width:card.width,height:card.height},texts:items.filter(e=>e.customData?.noteCardId===card.id).map(e=>e.text),fullyVisible:box.x>=stage.x-2&&box.y>=stage.y-2&&box.x+box.width<=stage.right+2&&box.y+box.height<=stage.bottom+2};}fiber=fiber.return;}return null;});
const settled=async()=>{await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
const capture=async(name)=>{const value=await read();observations.push({name,...value});await page.screenshot({path:join(evidence,name+".png")});return value;};
let fail=null;
try{
 await page.goto("http://127.0.0.1:"+app.port+"/?view=home");await page.getByLabel("搜尋全部知識").fill("研究地圖");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");
 await page.locator('.desk-record-open[data-desk-note="camera-canvas"]').click();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();
 await page.getByRole("button",{name:"插入筆記",exact:true}).click();await page.getByRole("combobox",{name:"搜尋要插入的筆記"}).fill("Attention");await page.getByRole("combobox",{name:"搜尋要插入的筆記"}).press("Enter");await expect(page.getByRole("button",{name:"開啟原筆記",exact:true})).toBeVisible();await expect.poll(async()=>!!(await read())).toBe(true);
 const original=(await read()).card;
 await page.setViewportSize({width:390,height:640});await settled();
 await page.setViewportSize({width:390,height:360});await settled();await capture("short");
 await page.setViewportSize({width:390,height:640});await settled();
 const beforeReload=await read();observations.push({name:"tall-before-immediate-reload",...beforeReload});
 await page.reload();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await expect.poll(async()=>!!(await read())).toBe(true);await settled();
 const reloaded=await capture("tall-reloaded");
 const visible=reloaded.fullyVisible,unchanged=JSON.stringify(original)===JSON.stringify(reloaded.card);
 // A deliberate pan remains the user's camera at the same viewport.
 const stage=reloaded.stage;await page.keyboard.down("Space");await page.mouse.move(stage.x+stage.width/2,stage.y+stage.height/2);await page.mouse.down();await page.mouse.move(stage.x+stage.width/2+18,stage.y+stage.height/2+12,{steps:3});await page.mouse.up();await page.keyboard.up("Space");await settled();
 const manual=await read();observations.push({name:"manual-pan-before-reload",...manual});await page.reload();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await expect.poll(async()=>!!(await read())).toBe(true);await settled();const manualReload=await capture("manual-pan-reloaded");
 const retained=Math.abs(manual.box.x-manualReload.box.x)<2&&Math.abs(manual.box.y-manualReload.box.y)<2&&Math.abs(manual.zoom-manualReload.zoom)<0.001;
 const result={phase,visibleAfterHeightChangeAndReload:visible,unchangedCardGeometry:unchanged,manualCameraRetained:retained,errors,observations};
 await writeFile(join(evidence,"results.json"),JSON.stringify(result,null,2)+"\n");console.log(JSON.stringify({phase,visible,unchanged,retained,errors}));
 if(phase==="after"){assert.ok(visible,"card outside preview after height change/reload");assert.ok(unchanged,"source card geometry changed");assert.ok(retained,"manual camera changed on same-viewport reload");assert.deepEqual(errors,[]);}
}catch(e){fail=e;await page.screenshot({path:join(evidence,"failure.png")}).catch(()=>{});await writeFile(join(evidence,"failure.txt"),String(e));}
finally{await browser.close();await app.close();await rm(dir,{recursive:true,force:true});}
if(fail)throw fail;
