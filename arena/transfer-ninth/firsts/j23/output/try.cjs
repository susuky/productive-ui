const {chromium}=require('playwright');
const http=require('node:http'), fs=require('node:fs'), path=require('node:path');
const assert=require('node:assert/strict');
const executablePath='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
module.exports = async function run(suite) {
 const server=http.createServer((req,res)=>{
  const ext={'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json'};
  const file=req.url.replace(/^\/museum\//,'').replace(/(^|\/)$/,'$1index.html');
  if(!req.url.startsWith('/museum/') || file.includes('..') || !fs.existsSync('site/'+file)){res.writeHead(404).end();return;}
  res.writeHead(200, {'content-type':(ext[file.split('.').at(-1)]||'text/plain')+'; charset=utf-8'});
  fs.createReadStream('site/'+file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/museum/';
 const errors=[];
 let browser;
 try {
  browser=await chromium.launch({executablePath,headless:true,args:['--disable-gpu']});
  console.log(new Date().toISOString(),process.version,require('playwright/package.json').version,browser.version(),url);
  async function start(width=1440,height=900) {
   const isMobile=width<500;
   const ctx=await browser.newContext({viewport:{width,height},isMobile,hasTouch:isMobile,locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block'});
   await ctx.route('**/*',route=>route.request().url().startsWith(url)?route.continue():(errors.push(route.request().url()),route.abort()));
   const page=await ctx.newPage();
   page.on('pageerror',x=>{console.error(x);errors.push(x.message)});
   page.setDefaultTimeout(3500);
   await page.goto(url);
   await page.waitForSelector('#rows li');
   console.log('Viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,visualViewport.width,visualViewport.height]));
   return page;
  }
  await suite({start,url,assert,fs});
  assert.deepEqual(errors,[]);
  console.log('PASS',new Date().toISOString());
 } catch(err) {
  console.error(err);process.exitCode=1;
  if(browser)for(const ctx of browser.contexts())for(const page of ctx.pages())await page.screenshot({path:'output/failure-'+Date.now()+'.png'}).catch(()=>{});
 } finally {
  if(browser) await browser.close();
  server.close();
 }
};
