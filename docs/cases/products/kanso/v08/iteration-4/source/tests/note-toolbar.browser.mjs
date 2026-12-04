import assert from "node:assert/strict";
import {mkdtemp,mkdir,rm,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {chromium,expect} from "@playwright/test";
import {startKanso} from "../server/index.mjs";

delete process.env.KANSO_ACCESS_TOKEN;
const dir=await mkdtemp(join(tmpdir(),"kanso-note-toolbar-"));
const evidence=resolve(process.env.KANSO_EVIDENCE_DIR||"artifacts/kanso-v08/iteration-4/controls");
await mkdir(evidence,{recursive:true});
const app=await startKanso({dataDir:dir,host:"127.0.0.1",port:0,previewPort:0,seed:false});
app.ctx.createNote({id:"toolbar-note",title:"把證據寫進筆記",kind:"document",content:{blocks:[{id:"intro",type:"paragraph",content:"寫下下一步，保留每次修改與閱讀的脈絡。"}]}});
const browser=await chromium.launch(),errors=[],results=[];
const context=await browser.newContext({viewport:{width:1440,height:960},locale:"zh-TW",serviceWorkers:"block"});
const page=await context.newPage();
page.on("pageerror",error=>errors.push(error.message));
const url="http://127.0.0.1:"+app.port+"/?note=toolbar-note";
const more=()=>page.getByLabel("更多操作",{exact:true});
const menu=()=>page.locator(".document-menu > .popover-menu");
const openMenu=async()=>{if(!await page.locator(".document-menu").evaluate(el=>el.open))await more().click();};
const select=async name=>{await openMenu();await menu().getByRole("button",{name,exact:true}).click();};
const mode=async name=>{await openMenu();const entry=menu().locator(".workspace-mode-menu");if(!await entry.evaluate(el=>el.open))await entry.locator("summary").click();await entry.getByRole("menuitemradio",{name,exact:true}).click();};
const report=(name,data={})=>{results.push({name,...data});console.log("PASS",name,JSON.stringify(data));};
const screenshot=async name=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:join(evidence,name+".png")});};
const hit=async locator=>locator.evaluate(el=>{const b=el.getBoundingClientRect(),at=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom,reachable:!!at&&(el===at||el.contains(at))};});
try {
 await page.goto(url);await expect(page.locator(".note-primary .bn-editor")).toBeVisible();await expect(page.locator(".save-status")).toHaveAttribute("data-state","saved");
 await expect(page.locator(".toolbar-actions > .workspace-mode-menu")).toHaveCount(0);
 await select("收藏筆記");await expect.poll(()=>app.ctx.getNote("toolbar-note").favorite).toBeTruthy();
 await page.reload();await expect(page.locator(".note-primary .bn-editor")).toBeVisible();await openMenu();await expect(menu().getByRole("button",{name:"取消收藏",exact:true})).toHaveAttribute("aria-pressed","true");
 await page.keyboard.press("Escape");await expect(more()).toBeFocused();
 report("favorite in note menu persists across reload; Escape returns to overflow");
 for(const [action,label] of [["版本歷史","版本歷史"],["雙向連結","關聯知識"]]) {
  await select(action);await expect(page.getByRole("complementary",{name:label,exact:true})).toBeVisible();
  await page.getByRole("button",{name:"關閉面板",exact:true}).click();await expect(more()).toBeFocused();
 }
 report("history and backlinks open from overflow and return keyboard focus");
 await select("收合頂部");await expect(page.locator("#document-heading")).not.toBeVisible();await page.locator(".toolbar-actions > .header-collapse-toggle").click();await expect(page.locator("#document-heading")).toBeVisible();
 report("heading collapse retains direct restore");
 await mode("專注寫作");await expect(page.locator(".workspace")).toHaveClass(/focus-mode/);await page.getByRole("button",{name:"結束專注模式",exact:true}).first().click();
 await mode("研究");await expect(page.getByRole("complementary",{name:"關聯知識",exact:true})).toBeVisible();await page.getByRole("button",{name:"關閉面板",exact:true}).click();
 await mode("並排比較");await expect(page.locator(".secondary-container.split")).toBeVisible();await mode("瀏覽");await expect(page.locator(".secondary-container.split")).not.toBeVisible();
 report("embedded work-mode presets complete writing, research, comparison and return");
 await select("在圖譜中查看");await expect(page.locator(".ks-graph-open").filter({hasText:"把證據寫進筆記"})).toBeVisible();await page.locator(".ks-graph-open").filter({hasText:"把證據寫進筆記"}).click();await expect(page.getByLabel("筆記標題",{exact:true})).toHaveValue("把證據寫進筆記");await expect(page.locator(".note-primary .bn-editor")).toContainText("寫下下一步");
 report("note menu graph opens its original source");
 await page.keyboard.press("Control+Shift+A");await expect(page.locator(".agent-panel")).toBeVisible();await page.keyboard.press("Escape");await expect(page.locator(".agent-panel")).not.toBeVisible();
 report("AI keyboard shortcut remains available");
 for(const [width,height] of [[390,640],[320,568],[390,360]]) {
  await page.setViewportSize({width,height});await expect(page.locator(".save-status-trigger > span")).toBeVisible();
  assert.ok(await page.locator(".save-status-trigger > span").evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=12));
  await expect(page.locator(".toolbar-actions > .agent-toggle")).not.toBeVisible();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await more().click();await expect(menu().getByRole("button",{name:"AI 助理",exact:true})).toBeVisible();
  const menuBox=await menu().boundingBox(),dockBox=await page.locator(".mobile-dock").boundingBox();
  assert.ok(menuBox.y>=48&&menuBox.y+menuBox.height<=dockBox.y,JSON.stringify({menuBox,dockBox}));
  await menu().getByRole("button",{name:"版本歷史",exact:true}).scrollIntoViewIfNeeded();
  const target=await hit(menu().getByRole("button",{name:"版本歷史",exact:true}));assert.ok(target.reachable&&target.height>=44);
  await screenshot("menu-"+width+"x"+height);await menu().getByRole("button",{name:"版本歷史",exact:true}).click();
  await expect(page.getByRole("complementary",{name:"版本歷史",exact:true})).toBeVisible();await page.getByRole("button",{name:"關閉面板",exact:true}).click();
  report("phone overflow has readable save state and reachable 44px history action",{width,height,menuBox,target});
 }
 await select("AI 助理");await expect(page.locator(".agent-panel")).toBeVisible();await page.keyboard.press("Escape");await expect(page.locator(".agent-panel")).not.toBeVisible();
 await mode("專注寫作");await expect(page.locator(".workspace")).toHaveClass(/focus-mode/);await page.getByRole("button",{name:"結束專注模式",exact:true}).first().click();
 report("short phone AI and work mode remain available through overflow");
 const touch=await browser.newContext({viewport:{width:320,height:568},locale:"zh-TW",hasTouch:true,serviceWorkers:"block"});
 const phone=await touch.newPage();phone.on("pageerror",error=>errors.push(error.message));await phone.goto(url);await expect(phone.locator(".note-primary .bn-editor")).toBeVisible();await expect(phone.locator(".save-status")).toHaveAttribute("data-state","saved");
 await touch.setOffline(true);await phone.getByLabel("筆記標題",{exact:true}).fill("把證據寫進筆記｜待同步");await phone.getByLabel("筆記標題",{exact:true}).blur();await expect(phone.locator(".save-status")).toHaveAttribute("data-state","offline");
 const offline=phone.getByRole("button",{name:"離線・待同步",exact:true});await offline.tap();await expect(phone.locator(".save-status-detail:popover-open")).toContainText("連線恢復後會自動儲存");const statusBox=await hit(offline);assert.ok(statusBox.reachable&&statusBox.x+statusBox.width<=320&&statusBox.height>=44);
 await phone.screenshot({path:join(evidence,"touch-offline-320.png")});await touch.setOffline(false);await expect(phone.locator(".save-status")).toHaveAttribute("data-state","saved");await phone.reload();await expect(phone.getByLabel("筆記標題",{exact:true})).toHaveValue("把證據寫進筆記｜待同步");await touch.close();
 report("320px save detail opens through touch and reconnection persists the edit",{statusBox});
 assert.deepEqual(errors,[]);
} catch(error) {await screenshot("failure").catch(()=>{});console.error("STATE",page.url(),(await page.locator("body").innerText()).slice(0,2400));throw error;}
finally {await writeFile(join(evidence,"results.json"),JSON.stringify({results,errors},null,2));await browser.close();await app.close();await rm(dir,{recursive:true,force:true});}
