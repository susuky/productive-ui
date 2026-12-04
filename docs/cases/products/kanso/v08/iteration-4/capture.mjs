import {chromium,expect} from "/home/nvidia/ping/kanso/node_modules/@playwright/test/index.mjs";
import {writeFile,mkdir} from "node:fs/promises";
import {join} from "node:path";
import {measureWorkspace} from "/home/nvidia/ping/productive-ui/skills/productive-ui/scripts/measure-workspace.mjs";
const phase=process.argv[2]||"before",out="/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-4/"+phase;
await mkdir(out,{recursive:true});
const browser=await chromium.launch(),errors=[],results=[];
try {
for(const [width,height] of [[1440,960],[390,640],[320,568],[390,360]]) {
const context=await browser.newContext({viewport:{width,height},locale:"zh-TW",serviceWorkers:"block"});const page=await context.newPage();page.on("pageerror",error=>errors.push(error.message));
await page.goto("http://127.0.0.1:4350/?view=home");await expect(page.getByLabel("搜尋全部知識")).toBeVisible();await page.getByLabel("搜尋全部知識").fill("Attention");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await page.locator('.desk-record-open[data-desk-note="controls-attention"]').click();await expect(page.locator(".note-primary .bn-editor")).toBeVisible();await expect(page.locator(".save-status")).toHaveAttribute("data-state","saved");await page.evaluate(()=>document.fonts.ready);await page.mouse.move(1,height-1);
await page.screenshot({path:join(out,width+"x"+height+".png")});
const toolbar=await page.locator(".content-toolbar").evaluate(el=>({height:el.getBoundingClientRect().height,controls:[...el.querySelectorAll("button,summary")].filter(e=>e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&e.getBoundingClientRect().top>=el.getBoundingClientRect().top&&e.getBoundingClientRect().bottom<=el.getBoundingClientRect().bottom).map(e=>({name:e.getAttribute("aria-label")||e.textContent.trim(),x:e.getBoundingClientRect().x,width:e.getBoundingClientRect().width,opacity:getComputedStyle(e).opacity}))}));
const bodyY=await page.locator(".note-primary .bn-editor p").first().evaluate(el=>el.getBoundingClientRect().y);
const workspace=await page.evaluate(measureWorkspace,{workspace:".note-primary .editor-region",text:".bn-editor p"});
results.push({width,height,bodyY,toolbar,workspace});
await page.getByLabel("更多操作",{exact:true}).click();await page.screenshot({path:join(out,width+"x"+height+"-menu.png")});
console.log(JSON.stringify({width,height,bodyY,toolbar}));await context.close();
}
} finally {await writeFile(join(out,"results.json"),JSON.stringify({results,errors},null,2));await browser.close();}
