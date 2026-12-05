import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
const require=createRequire("/home/nvidia/ping/kanso/package.json");
const {chromium,expect}=require("@playwright/test");
const out=dirname(fileURLToPath(import.meta.url)),browser=await chromium.launch(),results=[];
try{
 for(const {base,kind} of [{base:"http://127.0.0.1:4310",kind:"workspace"},{base:process.argv[2],kind:"sign-in"}].filter(x=>x.base)){
  const errors=[],failed=[],httpErrors=[],assets=[];
  const context=await browser.newContext({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});
  const page=await context.newPage();page.setDefaultTimeout(30000);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("requestfailed",r=>failed.push({url:r.url(),error:r.failure()?.errorText}));
  page.on("response",r=>{
   if(["script","stylesheet"].includes(r.request().resourceType()))assets.push({url:r.url(),type:r.request().resourceType(),status:r.status()});
   if(r.status()>=400)httpErrors.push({url:r.url(),status:r.status()});
  });
  const url=base.replace(/\/$/,"")+"/?view=home";
  try{
   const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:30000});
   const redirects=[];let prior=response.request().redirectedFrom();while(prior){redirects.unshift(prior.url());prior=prior.redirectedFrom();}
   const result={requestedUrl:url,url:page.url(),origin:new URL(page.url()).origin,httpStatus:response.status(),redirects,readyState:kind,readOnly:true};
   if(kind==="workspace"){
    await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false",{timeout:30000});
    result.workspaceLoaded=true;
    result.newNoteVisible=await page.getByRole("button",{name:"新增筆記",exact:true}).first().isVisible();
   }else{
    await expect(page.getByText("使用 Google 登入",{exact:true})).toBeVisible({timeout:30000});
    result.title=await page.title();
    result.signInVisible=true;
    result.assetDeclarations=await page.evaluate(()=>({external:[...document.querySelectorAll("script[src],link[rel=stylesheet]")].map(x=>x.src||x.href),inlineStyleCount:document.querySelectorAll("style").length,inlineScriptCount:document.querySelectorAll("script:not([src])").length}));
   }
   Object.assign(result,{assets,runtimeErrors:errors,failedRequests:failed,httpErrors});
   results.push(result);
   if(result.httpStatus!==200||errors.length||failed.length||httpErrors.length||kind==="workspace"&&!result.newNoteVisible)process.exitCode=1;
  }catch(e){results.push({requestedUrl:url,url:page.url(),readyState:false,error:String(e.stack||e),assets,runtimeErrors:errors,failedRequests:failed,httpErrors,readOnly:true});process.exitCode=1;}
  await context.close();
 }
}finally{
 await browser.close();
 await writeFile(join(out,"deployment-smoke-results.json"),JSON.stringify(results,null,2)+"\n");
 console.log(JSON.stringify(results.map(({assets,...r})=>({...r,assetResponses:assets.length}))));
}
