const {chromium} = require("playwright");
const http = require("node:http"), fs = require("node:fs"), path=require('node:path');
module.exports=async fn=>{
 let root="site/";
 const server=http.createServer((req,res)=>{
  const key=req.url.replace(/^\/desk\//,'')||'index.html';
  if(!/^[a-zA-Z0-9._-]+$/.test(key)||!fs.existsSync(root+key)){res.writeHead(404);res.end();return}
  res.setHeader("Content-Type",({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'})[path.extname(key)]+'; charset=utf-8');
  res.end(fs.readFileSync(root+key))
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 let browser;
 try{
  const url='http://127.0.0.1:'+server.address().port+'/desk/';
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']});
  const fresh=async(width,height)=>{
   const context=await browser.newContext({locale:'en-US',deviceScaleFactor:1,viewport:{width,height},isMobile:width<500,hasTouch:width<500});
   await context.route('**/*',route=>route.request().url().startsWith(url)||route.request().url().startsWith('blob:')?route.continue():route.abort());
   const page=await context.newPage();page.setDefaultTimeout(2600);
   page.on('pageerror',err=>console.error('pageerror',err));
   await page.goto(url); return page;
  };
  await fn(fresh,url,legacy=>{root=legacy?"input/product/":"site/"});
 } finally {if(browser)await browser.close();server.close()}
};
