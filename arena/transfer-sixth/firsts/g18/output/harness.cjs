const fs=require("node:fs"), path=require("node:path"), http=require("node:http"), {chromium}=require("playwright");
const assert = require('node:assert/strict');
module.exports = async (run, folder="site")=>{
 const host=http.createServer((req,res)=>{
  const url = new URL(req.url,'http://localhost');
  let f=path.resolve(folder,decodeURIComponent(url.pathname).slice('/work/'.length)||'index.html');
  if (!f.startsWith(path.resolve(folder)+'/')|| !fs.statSync(f,{throwIfNoEntry:false})?.isFile()){res.writeHead(404); return res.end();}
  res.setHeader("Content-Type",({'.html':'text/html','.css':'text/css','.js':'text/javascript','.dot':'text/plain'})[path.extname(f)]||'application/octet-stream');
  fs.createReadStream(f).pipe(res);
 });
 await new Promise(resolve=>host.listen(0,"127.0.0.1",resolve));
 const origin="http://127.0.0.1:"+host.address().port;
 const url=origin+'/work/';
 let browser;
 try{
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu','--no-sandbox']});
  async function open(width=1440,height=900,href=url) {
   const mobile=width<600;
   const c=await browser.newContext({viewport:{width,height},locale:"en-US",deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
   await c.route('**/*',route=>{const req=new URL(route.request().url());if (req.origin===origin || ['data:','blob:'].includes(req.protocol))return route.continue();console.log('blocked',req.host);return route.abort()});
   const p=await c.newPage();
   p.setDefaultTimeout(4000);
   p.on("pageerror",err=>console.log('ERROR',err.message));
   p.on("console",msg=>{if(msg.type()==="error")console.log("console",msg.text().slice(0,150))});
   p.act=sel=>mobile?p.locator(sel).tap():p.locator(sel).click();
   p.shot=name=>p.screenshot({path:'output/'+name+'.png'});
   await p.goto(href);
   await p.waitForSelector('#review svg, #review #text, #review img, #review.error');
   console.log('CSS viewport / touch',await p.evaluate(()=>[innerWidth,innerHeight, navigator.maxTouchPoints,document.documentElement.scrollWidth]));
   return p;
  }
  await run(open,url,browser);
 } finally {await browser?.close();host.closeAllConnections();host.close()}
};
