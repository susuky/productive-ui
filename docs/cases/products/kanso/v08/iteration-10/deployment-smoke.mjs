import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
const require=createRequire("/home/nvidia/ping/kanso/package.json");
const {chromium,expect}=require("@playwright/test");
const out=dirname(fileURLToPath(import.meta.url));
const errors=[],browser=await chromium.launch();
let result;
try {
 const context=await browser.newContext({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});
 const page=await context.newPage();page.setDefaultTimeout(20000);page.on("pageerror",e=>errors.push(e.message));
 const response=await page.goto("http://127.0.0.1:4310/?view=home");
 await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");
 result={url:"http://127.0.0.1:4310/?view=home",httpStatus:response.status(),workspaceLoaded:true,newNoteVisible:await page.getByRole("button",{name:"新增筆記",exact:true}).first().isVisible(),runtimeErrors:errors,readOnly:true};
 await writeFile(join(out,"deployment-smoke-results.json"),JSON.stringify(result,null,2)+"\n");
 console.log(JSON.stringify(result));if(errors.length)process.exitCode=1;
} catch(e) {
 result={url:"http://127.0.0.1:4310/?view=home",workspaceLoaded:false,error:String(e.stack||e),runtimeErrors:errors,readOnly:true};
 await writeFile(join(out,"deployment-smoke-results.json"),JSON.stringify(result,null,2)+"\n");console.error(JSON.stringify(result));process.exitCode=1;
} finally {await browser.close();}
