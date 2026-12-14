const {chromium}=require('playwright');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const base=path.resolve('site');
const chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const once=require('node:events').once;
const catalog=locale=>JSON.parse(fs.readFileSync('site/catalogs/'+locale+'.json','utf8'));
const download=async (p,selector)=>{
  const event=p.waitForEvent('download');
  await p.locator(selector).click();
  const file=await event;
  console.log('Downloaded',file.suggestedFilename());
  return JSON.parse(fs.readFileSync(await file.path(),'utf8'));
};
async function run(fn) {
  const server=http.createServer((req,res)=>{
    let name=decodeURIComponent(req.url.split('?')[0]).replace(/^\/museum\//,'');
    if(!name||name.endsWith('/')) name+='index.html';
    const file=path.resolve(base,name);
    if(!file.startsWith(base+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return}
    res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json','svg':'image/svg+xml'})[name.split('.').pop()]+'; charset=utf-8');
    fs.createReadStream(file).pipe(res);
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  const home=origin+'/museum/';
  const problems=[];
  let browser;
  try{
    browser=await chromium.launch({headless:true,executablePath:chrome,args:['--disable-gpu']});
    console.log('Chromium',browser.version(),new Date().toISOString());
    async function page(width=1440,height=900) {
      const phone=width<600;
      const c=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone,serviceWorkers:'block'});
      await c.route('**/*',r=>{
        if(new URL(r.request().url()).origin===origin)return r.continue();
        problems.push('external request '+r.request().url());return r.abort();
      });
      const p=await c.newPage();
      p.setDefaultTimeout(3500);
      p.on('pageerror',e=>{console.error(e.message);problems.push(e.message)});
      await p.goto(home);
      await p.waitForSelector('#rows li',{state:'attached'});
      console.log('CSS viewport',await dimensions(p));
      return p;
    }
    await fn({page,home,assert,catalog,download,dimensions});
    assert.deepEqual(problems,[]);
    console.log('PASS with no page errors or external requests');
  } finally {
    if(browser)await browser.close();
    server.close();
  }
}
const dimensions=p=>p.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}));
module.exports=fn=>run(fn).catch(e=>{console.error(e);process.exitCode=1});
