const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };
const work = path.join(__dirname, '..');
const sample = fs.readFileSync(path.join(work,'input/inputs/api.txt'),'utf8');
const viewports = [{width: 1440,height:900}, {width:390,height:640}, {width:320,height:480}];
async function run(label, procedure, windows=viewports) {
  const log = (...args) => {
    console.log(...args);
    fs.appendFileSync(path.join(__dirname,label+'.log'), args.map(a=>typeof a === 'string' ? a : JSON.stringify(a)).join(' ')+'\n');
  };
  log(new Date().toISOString(), process.version, require('playwright/package.json').version);
  const downloads = new Map();
  const server = http.createServer((req,res) => {
    const url = new URL(req.url,'http://127.0.0.1').pathname;
    if (downloads.has(url)) { res.writeHead(200,{'Content-Type':'image/svg+xml'}); res.end(downloads.get(url)); return }
    const route = url.slice('/tools/asciiflow/'.length) || 'index.html';
    const file = path.join(work, label==='native' ? 'input/inputs/asciiflow-original-site' : 'site', route);
    if (!url.startsWith('/tools/asciiflow/') || !fs.existsSync(file)) {res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
    const origin='http://127.0.0.1:'+server.address().port;
    const url=origin+'/tools/asciiflow/';
    log(browser.version());
    for (const viewport of windows) {
      const {width,height}=viewport, mobile=width<480;
      const ctx = await browser.newContext({viewport, isMobile:mobile, hasTouch:mobile, deviceScaleFactor:1, locale:'en-US', serviceWorkers:'block',acceptDownloads:true});
      const errors=[];
      await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin});
      await ctx.route('**/*',route=>{
        if (new URL(route.request().url()).origin===origin) return route.continue();
        errors.push(route.request().url());return route.abort();
      });
      const page=await ctx.newPage();
      ctx.on('weberror',e=>errors.push(String(e.error())));
      page.setDefaultTimeout(3500);
      const shot=async name=>page.screenshot({path:path.join(__dirname,label+'-'+width+'-'+name+'.png')});
      const measure=async()=>page.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,cell:window.__asciiflow__?.getCellSize()}));
      const act=async target=>mobile?target.tap():target.click();
      const id=s=>page.getByTestId(s);
      const paste=async s=>{await page.evaluate(t=>navigator.clipboard.writeText(t),s);await page.keyboard.press('Control+v')};
      const text=()=>page.evaluate(()=>window.__asciiflow__.getCommittedText());
      try {
        await page.goto(url); await page.locator('#ascii-canvas').waitFor();
        await page.locator('#logo-interstitial').waitFor({state:'hidden',timeout:5200});
        log('viewport',await measure());
        await procedure({page,ctx,width,height,log,mobile,shot,measure,act,id,paste,text,sample,downloads,origin,url,assert});
        assert.deepEqual(errors,[]); log('OK',width);
      }catch(e) {
        log('FAIL',width,String(e.stack),errors);
        await shot('failure-'+Date.now()).catch(()=>{});
        process.exitCode=1;
      }finally{await ctx.close()}
    }
  }finally{
    await browser?.close();server.close();
  }
}
module.exports={run,viewports};
