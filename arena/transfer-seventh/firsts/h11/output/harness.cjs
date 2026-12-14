const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../site');
const files={'.js':'text/javascript','.css':'text/css','.html':'text/html','.wav':'audio/wav','.json':'application/json'};
module.exports=async function(check) {
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,req.url.slice('/recordings/'.length)||'index.html');
  if(!req.url.startsWith('/recordings/')||!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);return res.end()}
  const size=fs.statSync(file).size, range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);
  const start=Number(range?.[1]||0),end=Number(range?.[2]||size-1);
  res.writeHead(range?206:200,{'Accept-Ranges':'bytes','Content-Length':end-start+1,'Content-Type':files[path.extname(file)],...(range?{'Content-Range':'bytes '+start+'-'+end+'/'+size}:{})});
  fs.createReadStream(file,{start,end}).pipe(res)
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/recordings/';
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  async function visit(width=1440,height=900,init) {
   const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500,acceptDownloads:true});
   const page=await ctx.newPage();page.setDefaultTimeout(4000);
   if(init)await page.addInitScript(init);
   page.on('pageerror',e=>console.log('PAGE ERROR',e));page.on('console',m=>{if(m.type()==='error')console.log('console',m.text())});
   await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():(console.log('blocked',r.request().url()),r.abort()));
   await page.goto(url);await page.waitForSelector('article');
   const viewport=await page.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,document.documentElement.scrollWidth,navigator.maxTouchPoints]);
   console.log('CSS width/height, scale, scrollWidth, touch',viewport);
   return page;
  }
  await check(visit,assert,fs);
 }finally{await browser?.close();server.closeAllConnections();server.close()}
}
