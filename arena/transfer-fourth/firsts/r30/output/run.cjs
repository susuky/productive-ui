const {chromium}=require('playwright');
const {createServer}=require('node:http');
const fs=require('node:fs');
module.exports=async function run(test){
 const server=createServer((req,res)=>{
   const pathname=new URL(req.url,'http://127.0.0.1').pathname;
   const file=pathname.replace(/^\/nested\/calibration\//,'')||'index.html';
   try{
    const data=fs.readFileSync('site/'+file);
    res.writeHead(200,{'Content-Type':({html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',csv:'text/csv'})[file.split('.').pop()]+'; charset=utf-8'});
    res.end(data);
   }catch{res.writeHead(404);res.end()}
 });
 let browser;
 try{
   await new Promise(r=>server.listen(0,'127.0.0.1',r));
   browser=await chromium.launch({headless:true,args:['--use-mock-keychain','--password-store=basic','--disable-gpu']});
   const base='http://127.0.0.1:'+server.address().port+'/nested/calibration/';
   const errors=[];
   async function setup(viewport={width:1440,height:900},options={}){
     const page=await browser.newPage({viewport,...options});
     page.setDefaultTimeout(4000);
     page.on('pageerror',e=>{errors.push(e);console.error(e)});
     page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text())}});
     await page.route('**/*',route=>{if(!route.request().url().startsWith(base)) {errors.push('External request '+route.request().url());return route.abort()}return route.continue()});
     await page.goto(base);
     await page.waitForTimeout(140);
     return page;
   }
   await test(setup,errors);
   if(errors.length)throw Error(errors.length+' browser errors');
 }catch(e){console.error(e);process.exitCode=1}
 finally{if(browser)await browser.close();server.close()}
}
