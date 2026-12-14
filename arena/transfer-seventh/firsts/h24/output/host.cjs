const path = require('path'), http = require('http'), fs = require('fs'), {chromium} = require('playwright');
module.exports = async function run(test,root='site') {
 const server = http.createServer((req,res)=>{
  const file = path.resolve(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname.replace(/^\/editor\//,'')||'index.html'));
  const type = {'.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.wasm':'application/wasm'}[path.extname(file)];
  if (!file.startsWith(path.resolve(root)+'/') || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, {'Content-Type':type||'application/octet-stream'});fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin = 'http://127.0.0.1:'+server.address().port;
 let browser;
 try {
  browser = await chromium.launch({args:['--disable-gpu']});
  async function open(width) {
   const context=await browser.newContext({locale:'en-US',viewport:{width,height:({1440:900,390:640,320:480})[width]},deviceScaleFactor:1,hasTouch:width<700,isMobile:width<700});
   const page=await context.newPage();
   page.setDefaultTimeout(4000);
   await context.route('**/*',r=>r.request().url().startsWith(origin+'/')? r.continue(): (console.log('blocked',r.request().url()),r.abort()));
   page.on('pageerror',err=>console.log('ERROR',err.message,err.stack.slice(0,250)));
   page.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,140))});
   await page.goto(origin+'/editor/');
   await page.waitForFunction(()=>window.State&&window.AppConfig.layer);
   console.log('Viewport',await page.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,devicePixelRatio,navigator.maxTouchPoints,navigator.language]));
   await page.waitForTimeout(230);
   return page;
  }
  await test(open);
 } finally { await browser?.close();server.closeAllConnections();server.close(); }
};
