const http=require('node:http'),fs=require('node:fs'),{chromium}=require('playwright');
const sample=JSON.parse(fs.readFileSync('input/samples/evening.json')),key=sample.format;
async function run(test){
 const server=http.createServer((req,res)=>{
   const asset=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/desk\//,'');
   if(!/^(site|input\/app|output)\/[\w.-]*$/.test(asset)){res.writeHead(404);res.end();return}
   const file=asset.endsWith('/')?asset+'index.html':asset;
   fs.readFile(file,(e,bytes)=>{if(e){res.writeHead(404);res.end();return}res.setHeader('Content-Type',({'html':'text/html','json':'application/json','svg':'image/svg+xml','css':'text/css','js':'text/javascript'})[file.split('.').pop()]||'text/plain');res.end(bytes)})
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const url='http://127.0.0.1:'+server.address().port+'/desk/';
 let browser;
 try{
   browser=await chromium.launch({headless:true});
   const context=await browser.newContext({viewport:{width:320,height:568},locale:'zh-TW',hasTouch:true});
   const page=await context.newPage();
   page.setDefaultTimeout(3200);
   await test({url,browser,page,sample,key,fs,stored:async(p=page)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)})
 }finally{if(browser)await browser.close();server.close()}
}
module.exports=fn=>run(fn).catch(e=>{console.error(e);process.exitCode=1})
