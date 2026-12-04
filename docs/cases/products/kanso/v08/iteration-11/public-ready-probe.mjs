import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
const require=createRequire("/home/nvidia/ping/kanso/package.json");
const {chromium,expect}=require("@playwright/test");
const out=dirname(fileURLToPath(import.meta.url)),errors=[],failed=[],responses=[];
const browser=await chromium.launch();
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});
 const page=await context.newPage();
 page.on("pageerror",e=>errors.push(e.message));
 page.on("requestfailed",r=>failed.push({url:r.url(),failure:r.failure()?.errorText}));
 page.on("response",r=>{if(r.status()>=400)responses.push({url:r.url(),status:r.status()});});
 const response=await page.goto("https://kanso.learning-shelf.workers.dev/?view=home",{waitUntil:"domcontentloaded",timeout:30000});
 let ready=true,waitError=null;
 try{await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false",{timeout:30000});}catch(e){ready=false;waitError=String(e.message);}
 const result={status:response?.status(),url:page.url(),title:await page.title(),workspaceReady:ready,waitError,runtimeErrors:errors,failedRequests:failed.slice(0,10),httpErrors:responses.slice(0,10),readOnly:true};
 if(!ready)result.publicShell=await page.evaluate(()=>({forms:[...document.querySelectorAll("form")].map(x=>({method:x.method,action:x.action})),inputs:[...document.querySelectorAll("input")].map(x=>({type:x.type,name:x.name,placeholder:x.placeholder})),bodyChildren:[...document.body.children].slice(0,6).map(x=>({tag:x.tagName,class:x.className,id:x.id})),loginVisible:[...document.querySelectorAll("button,a")].map(x=>x.textContent.trim()).filter(x=>/登入|Sign in|Log in|Unlock|Continue|繼續/.test(x))}));
 await writeFile(join(out,"public-ready-probe-results.json"),JSON.stringify(result,null,2)+"\n");
 console.log(JSON.stringify(result));
}finally{await browser.close();}
