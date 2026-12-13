const fs=require('node:fs'),http=require('node:http');
const {chromium}=require('playwright');
const {default:AxeBuilder}=require('@axe-core/playwright');
const {auditInterface}=require('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs');
module.exports=async (test)=>{
 let server=http.createServer((req,res)=>{
   if(!req.url.startsWith('/path/stack/')){res.writeHead(404);res.end();return}
   const js=req.url.endsWith('offline.js');
   res.writeHead(200,{'Content-Type':js?'application/javascript':'text/html; charset=utf-8'});
   res.end(fs.readFileSync(js?'site/offline.js':'site/index.html'))
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/path/stack/';
 let browser;
 try{
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']});
 const errors=[];
 const make=async(width=1366,height=840,touch=false)=>{
   const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
   const page=await context.newPage();
   page.setDefaultTimeout(3500);
   page.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.message)});
   await page.goto(url);
   return page;
 };
 async function shot(p,name,full=false){
   await p.screenshot({path:'output/'+name+'.png',fullPage:full});
 }
 async function audit(page,name,axe=true){
   const result=await page.evaluate(auditInterface);
   let violations=[];
   if(axe)violations=(await new AxeBuilder({page}).analyze()).violations.map(({id,nodes})=>[id,nodes.map(n=>[n.target,n.failureSummary])]);
   fs.writeFileSync('output/'+name+'-audit.json',JSON.stringify({result,violations},null,2));
   console.log(name,result.observed,'findings',result.findings.length,[...new Set(result.findings.map(v=>v.rule))],'axe',violations.map(v=>v[0]));
 }
 await test({make,shot,audit,browser,url,errors,enlargeText,restoreText});
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
};

