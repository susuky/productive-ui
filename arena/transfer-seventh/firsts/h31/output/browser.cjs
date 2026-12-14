const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const dims = [[1440,900],[390,640],[320,480]];
const serve = async work => {
  const root = path.join(__dirname,'../site');
  const server = http.createServer((req,res)=>{
    const file = req.url.split('/').pop() || 'index.html';
    if (!fs.readdirSync(root).includes(file)) return res.writeHead(404).end();
    res.setHeader('content-type',({html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json'})[file.split('.').pop()]||'text/plain');
    res.end(fs.readFileSync(path.join(root,file)));
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const origin = 'http://127.0.0.1:'+server.address().port;
  const url = origin+'/nested/ledger/';
  let browser;
  const errors=[];
  try {
    browser = await chromium.launch({headless:true,args:['--disable-gpu']});
    async function page(width,height) {
      const context = await browser.newContext({viewport:{width,height},locale:'en-US',hasTouch:width<900,isMobile:width<900,deviceScaleFactor:1,acceptDownloads:true});
      await context.route('**/*',route=>{
        if (route.request().url().startsWith(origin+'/')) return route.continue();
        errors.push('Non-local '+route.request().url());
        return route.abort();
      });
      const p = await context.newPage();
      p.setDefaultTimeout(3000);
      p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
      p.on('console',e=>{if(e.type()==='error') console.error(e.text())});
      await p.goto(url);
      await p.waitForSelector('#receipts .row');
      console.log(await p.evaluate(()=>({innerWidth,innerHeight,devicePixelRatio,touch:navigator.maxTouchPoints,width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight})));
      assert.deepEqual(await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]),[width,height,width]);
      return p;
    }
    await work(page,dims);
    assert.deepEqual(errors,[]);
    console.log('No page errors or non-local requests');
  } finally {
    if (browser) await browser.close();
    await new Promise(done=>server.close(done));
  }
};
module.exports=serve;
