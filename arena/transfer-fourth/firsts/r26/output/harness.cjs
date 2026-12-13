const { chromium } = require('playwright');
const fs = require('node:fs');
const http = require('node:http');
const assert = require('node:assert/strict');
const sample = JSON.parse(fs.readFileSync('input/samples/round.json','utf8'));
const prefix = '/offline/venue/';
const types = {js:'text/javascript',svg:'image/svg+xml',html:'text/html',css:'text/css',png:'image/png'};
const errors=[];
const srv = http.createServer((req,res)=>{
  const route = new URL(req.url,'http://localhost').pathname;
  if (!route.startsWith(prefix)) {res.writeHead(404); res.end();return;}
  const file = 'site/'+(route.slice(prefix.length)||'index.html');
  try {
    res.setHeader('Content-Type',types[file.split('.').pop()]||'text/plain');
    res.end(fs.readFileSync(file));
  } catch {res.writeHead(404);res.end();}
});
async function run(tests) {
  await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    const url = 'http://127.0.0.1:'+srv.address().port+prefix;
    browser = await chromium.launch({headless:true,args:['--disable-gpu']});
    async function fresh(width=1366,height=768,touch=false) {
      const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
      await context.route('**/*', route=>{
        if (!route.request().url().startsWith(url)) {
          errors.push('Non-local request: '+route.request().url());
          return route.abort();
        }
        return route.continue();
      });
      const page=await context.newPage();
      page.setDefaultTimeout(3000);
      page.on('pageerror',err=>{console.log('ERROR',err.message);errors.push(err.message)});
      page.on('response',r=>{if (r.status()>=400) errors.push(r.url()+' '+r.status())});
      await page.goto(url);
      await page.waitForTimeout(120);
      return page;
    }
    async function capture(page,name) {
      await page.waitForTimeout(260);
      await page.screenshot({path:'output/'+name+'.png'});
    }
    async function load(page,file='input/samples/round.json') {
      const chooser=page.waitForEvent('filechooser');
      await page.click('#import');
      await (await chooser).setFiles(file);
      await page.waitForTimeout(150);
    }
    async function download(page,kind,name) {
      await page.click('#export');
      const peek=page.waitForEvent('download');
      await page.click('#'+kind);
      const d=await peek;
      const path='output/'+name+'.'+kind;
      await d.saveAs(path);
      const content=fs.readFileSync(path,'utf8');
      return kind==='json'? JSON.parse(content):content;
    }
    await tests({fresh,capture,load,download,sample,assert,fs});
    assert.deepEqual(errors,[]);
    console.log('No page errors, failed resources or non-local requests.');
  } finally {
    await browser?.close();
    srv.close();
  }
}
module.exports=run;
