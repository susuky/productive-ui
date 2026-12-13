const fs=require('node:fs'),http=require('node:http'),{chromium}=require('playwright');
module.exports=async function run(test){
 const server=http.createServer((req,res)=>{
  let path=req.url.split('?')[0].replace(/^\/tests\//,'');
  if(path.endsWith('/'))path+='index.html';
  if(!/^(site|input\/app|output)\/[\w.-]+$/.test(path)||!fs.existsSync(path))return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':({'html':'text/html','js':'text/javascript','css':'text/css','json':'application/json'})[path.split('.').pop()]+';charset=utf-8'});
  fs.createReadStream(path).pipe(res);
 });
 await new Promise(done=>server.listen(0,'127.0.0.1',done));let browser;
 try{
 browser=await chromium.launch({headless:true});
 const addr='http://127.0.0.1:'+server.address().port+'/tests/';
 const errors=[];
 async function open(width,height,route='site/'){
   const context=await browser.newContext({viewport:{width,height},isMobile:width<=500,hasTouch:width<=500});
   const page=await context.newPage();page.setDefaultTimeout(3000);
   page.on('pageerror',e=>errors.push(String(e)));
   await page.goto(addr+route);return page;
 }
 await test({addr,open,browser,fs,errors}); if(errors.length) throw Error(errors.join('\n'));
 }finally{if(browser)await browser.close();server.close()}
};
