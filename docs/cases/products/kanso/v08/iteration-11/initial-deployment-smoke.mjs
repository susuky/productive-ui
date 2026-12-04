import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
const require=createRequire("/home/nvidia/ping/kanso/package.json");
const {chromium,expect}=require("@playwright/test");
const out=dirname(fileURLToPath(import.meta.url));
const browser=await chromium.launch(),results=[];
try {
 for(const base of ["http://127.0.0.1:4310",process.argv[2]].filter(Boolean)){
  const errors=[],context=await browser.newContext({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});
  const page=await context.newPage();page.setDefaultTimeout(30000);page.on("pageerror",e=>errors.push(e.message));
  const url=base.replace(/\/$/,"")+"/?view=home";
  try{
   const response=await page.goto(url);
   await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");
   const result={url,httpStatus:response.status(),workspaceLoaded:true,newNoteVisible:await page.getByRole("button",{name:"新增筆記",exact:true}).first().isVisible(),runtimeErrors:errors,readOnly:true};
   results.push(result);if(result.httpStatus!==200||!result.newNoteVisible||errors.length)process.exitCode=1;
  }catch(e){results.push({url,workspaceLoaded:false,error:String(e.stack||e),runtimeErrors:errors,readOnly:true});process.exitCode=1;}
  await context.close();
 }
}finally{
 await browser.close();
 await writeFile(join(out,"deployment-smoke-results.json"),JSON.stringify(results,null,2)+"\n");
 console.log(JSON.stringify(results));
}
