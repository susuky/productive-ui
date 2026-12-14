const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const run = async fn => {
  const server = http.createServer((req,res)=>{
    const rel = decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1)).replace(/\/$/,'/index.html');
    if (!/^(input\/product|site|output|input\/fixtures)\//.test(rel)||rel.includes('..')) {res.writeHead(404).end();return}
    fs.readFile(rel,(err,data)=>{
      if(err) {res.writeHead(404).end();return}
      res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'application/javascript',png:'image/png',svg:'image/svg+xml',wasm:'application/wasm',json:'application/json'})[rel.split('.').pop()]||'application/octet-stream');
      res.end(data)
    })
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try{
    browser = await chromium.launch({args:['--disable-gpu']});
    const base = 'http://127.0.0.1:'+server.address().port+'/';
    async function pageAt(width,where='site/'){
      const phone=width!==1440, height=phone?(width===390?640:480):900;
      const context = await browser.newContext({isMobile:phone,hasTouch:phone,deviceScaleFactor:1,locale:'en-US',viewport:{width,height}});
      const page=await context.newPage();
      page.setDefaultTimeout(3000);
      await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
      page.on('pageerror',err=>console.error('pageerror',err));
      await page.goto(base+where); await page.waitForTimeout(250);
      return page;
    }
    await fn(pageAt,browser,base)
  } finally {if (browser) await browser.close(); server.closeAllConnections();server.close()}
};
module.exports = run;
