import {chromium,expect} from "@playwright/test";
import {writeFile,mkdir} from "node:fs/promises";
const out="/home/nvidia/ping/kanso/artifacts/kanso-v08/iteration-2/cold-matched";await mkdir(out,{recursive:true});
const browser=await chromium.launch(),results=[];
for(const [name,base] of [["initial","http://127.0.0.1:4330"],["final","http://127.0.0.1:5201"]]){
 for(const [device,viewport]of[["desktop",{width:1440,height:960}],["phone",{width:390,height:640}],["narrow",{width:320,height:568}],["short",{width:390,height:360}]]){
  const ctx=await browser.newContext({viewport,locale:"zh-TW",timezoneId:"Asia/Taipei",reducedMotion:"reduce",serviceWorkers:"block"}),page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));await page.clock.setFixedTime(new Date("2026-12-04T12:00:00Z"));
  await page.addInitScript(()=>{localStorage.setItem("kanso-navigation",JSON.stringify({scope:"inbox",id:""}));localStorage.setItem("kanso-workspace-layout",JSON.stringify({listHidden:false}));});
  const capture=async(state)=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:out+"/"+name+"-"+device+"-"+state+".png"});};
  await page.goto(base+"/?view=home");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await capture("entry");
  const entry=await page.evaluate(()=>{const r=document.querySelector(".desk-feature")?.getBoundingClientRect(),list=[...document.querySelectorAll(".desk-record")].map(e=>e.getBoundingClientRect());return{featureHeight:r?.height,firstRecordY:list[0]?.top,fullyVisibleRecords:list.filter(b=>b.top>=0&&b.bottom<=innerHeight-58).length,partlyVisibleRecords:list.filter(b=>b.top<innerHeight-58&&b.bottom>0).length};});
  await page.getByLabel("搜尋全部知識").fill("Attention");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await page.locator('.desk-record-open[data-desk-note="v08-attention"]').click();await expect(page.locator(".note-primary .bn-editor")).toBeVisible();await capture("reading");
  const reading=await page.evaluate(()=>{const p=document.querySelector(".note-primary .bn-editor p")?.getBoundingClientRect(),w=document.querySelector(".note-primary .note-workspace")?.getBoundingClientRect();return{bodyY:p?.top,visibleBodyHeight:p&&w?Math.max(0,w.bottom-p.top):0,workspaceWidth:document.querySelector(".content-workspace")?.getBoundingClientRect().width,listVisible:document.querySelector(".notes-pane")?.checkVisibility(),visibleEmptyProperties:[...document.querySelectorAll(".record-property")].filter(e=>e.checkVisibility()&&e.textContent.includes("空白")).length,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)};});
  results.push({name,device,viewport,entry,reading,errors});
  if(name==="final"&&device==="desktop"){
   await page.locator(".workspace-mode-menu > summary").click();await page.getByRole("menuitemradio",{name:"圖譜探索",exact:true}).click();
   await expect(page.getByRole("complementary",{name:"局部圖譜",exact:true})).toBeVisible();await expect.poll(()=>page.locator(".context-panel .react-flow__node").count()).toBeGreaterThan(0);
   await capture("composition-b-research");
  }
  await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:1440,height:960},locale:"zh-TW",reducedMotion:"reduce",serviceWorkers:"block"}),page=await ctx.newPage();
 await page.goto(base+"/?view=home");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");
 await page.getByLabel("搜尋全部知識").fill("研究地圖");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await page.locator('.desk-record-open[data-desk-note="v08-canvas"]').click();await expect(page.locator(".excalidraw canvas.interactive")).toBeVisible();await page.waitForTimeout(350);
 let box=await page.locator(".canvas-stage").boundingBox();await page.mouse.click(box.x+box.width/2,box.y+box.height/2);await page.screenshot({path:out+"/"+name+"-canvas-desktop.png"});
 for(const [device,width,height]of[["phone",390,640],["narrow",320,568]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(350);
  const recovery=page.getByRole("button",{name:"捲動回到內容",exact:true});const recoveryNeeded=await recovery.isVisible();if(recoveryNeeded)await recovery.click();
  await page.screenshot({path:out+"/"+name+"-canvas-"+device+".png"});
  const canvas=await page.evaluate(()=>{const r=document.querySelector(".canvas-stage").getBoundingClientRect();return{stageY:r.top,stageHeight:r.height,controls:[...document.querySelectorAll(".canvas-editor button,.canvas-editor summary,.canvas-editor label")].filter(e=>{if(!e.checkVisibility())return false;const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight-58}).length,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)};});
  results.push({name,device,canvas,recoveryNeeded,sourceActionVisible:await page.getByRole("button",{name:"開啟原筆記",exact:true}).isVisible()});
 }
 await ctx.close();
}
await browser.close();await writeFile(out+"/measurements.json",JSON.stringify({method:"Identical isolated 16-note data on backend4330, including the cold review edits. Same viewport, locale, time and explicit inbox/list preference. No source content edits. Canvas uses the existing inserted object and tests desktop-to-phone resizing.",results},null,2));console.log(JSON.stringify(results,null,2));