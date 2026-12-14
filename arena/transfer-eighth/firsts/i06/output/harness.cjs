const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const {chromium} = require('playwright');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'};
exports.run = async (dir, check) => {
  const base=path.resolve(dir);
  const server = http.createServer((req,res)=>{
    let name=req.url.split('?')[0].replace(/^\/workbench\//,'');
    if(!name || name.endsWith('/')) name+='index.html';
    const file=path.resolve(base,name);
    if(!file.startsWith(base+'/') || !fs.existsSync(file)){res.writeHead(404).end();return}
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='http://127.0.0.1:'+server.address().port+'/workbench/';
  let browser;
  try {
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    const context=async (width,height)=>{
      const phone=width<600;
      const ctx=await browser.newContext({locale:'en-US',deviceScaleFactor:1,viewport:{width,height},isMobile:phone,hasTouch:phone});
      await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
      ctx.setDefaultTimeout(3500);
      ctx.on('page',p=>{ p.on('pageerror',e=>console.log('Page error',e.message)); p.on('console',m=>{if(m.type()==='error')console.log('Error',m.text())}); });
      return ctx;
    };
    await check(context,url);
  } finally {await browser?.close();server.closeAllConnections();server.close()}
};
