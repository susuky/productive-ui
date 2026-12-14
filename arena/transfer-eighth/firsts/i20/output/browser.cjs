const {chromium}=require('playwright'), fs=require('node:fs'), http=require('node:http'), path=require('node:path');
module.exports=async function test(fn) {
 const server=http.createServer((req,res)=>{
  const p=decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  if(!p.startsWith('/branch/desk/'))return res.writeHead(404).end();
  const file=path.join('site',p.slice(13)||'index.html');
  fs.readFile(file,(e,b)=>{if(e)return res.writeHead(404).end(); res.writeHead(200,{'Content-Type':({'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'})[path.extname(file)]+'; charset=utf-8'}).end(b)});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  const origin='http://127.0.0.1:'+server.address().port,url=origin+'/branch/desk/', blocked=[],errors=[];
  const open=async(width,height)=>{
   const ctx=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block'});
   await ctx.route('**/*',r=>{if(new URL(r.request().url()).origin===origin)return r.continue();blocked.push(r.request().url());return r.abort()});
   const page=await ctx.newPage();page.setDefaultTimeout(3000);
   page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
   await page.goto(url);console.log('viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.language,navigator.maxTouchPoints]));
   return page;
  };
  await fn(open,{url,errors,blocked});console.log({errors,blocked});if(errors.length||blocked.length)throw Error('Browser failure');
 } finally {await browser?.close();server.closeAllConnections();server.close()}
};
