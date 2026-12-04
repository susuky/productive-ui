import {chromium,expect} from "/home/nvidia/ping/kanso/node_modules/@playwright/test/index.mjs";
import {writeFile} from "node:fs/promises";
import {auditInterface} from "/home/nvidia/ping/productive-ui/skills/productive-ui/scripts/audit-interface.mjs";
const browser=await chromium.launch(),results=[];
try {
 for(const [width,height] of [[1440,960],[390,640],[320,568],[390,360]]) {
  const context=await browser.newContext({viewport:{width,height},locale:"zh-TW",serviceWorkers:"block"});
  const page=await context.newPage();
  await page.goto("http://127.0.0.1:4350/?view=home");await expect(page.getByLabel("搜尋全部知識")).toBeVisible();await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await page.evaluate(()=>document.fonts.ready);
  results.push({state:"home",...await page.evaluate(auditInterface,{root:".content-workspace"})});
  await page.getByLabel("搜尋全部知識").fill("Attention");await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");await page.locator('.desk-record-open[data-desk-note="controls-attention"]').click();await expect(page.locator(".note-primary .bn-editor")).toBeVisible();await expect(page.locator(".save-status")).toHaveAttribute("data-state","saved");
  await expect(page.getByRole("textbox",{name:"筆記內容",exact:true})).toBeVisible();
  await page.screenshot({path:'/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-4/accessibility-followup'+"/note-"+width+"x"+height+".png"});
  results.push({state:"note",...await page.evaluate(auditInterface,{root:".content-workspace"})});
  results.push({state:"toolbar",...await page.evaluate(auditInterface,{root:".content-toolbar"})});
  await page.getByLabel("更多操作",{exact:true}).click();results.push({state:"note-menu",...await page.evaluate(auditInterface,{root:".document-menu"})});
  await context.close();
 }
}finally{await browser.close();await writeFile("/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-4/accessibility-followup/audit.json",JSON.stringify(results,null,2));}
for(const r of results)console.log(JSON.stringify({state:r.state,viewport:r.viewport,findings:r.findings,manual:r.manual.length}));
