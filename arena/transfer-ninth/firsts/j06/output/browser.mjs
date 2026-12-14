import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { once } from 'node:events';
import assert from 'node:assert/strict';
export const sample = await readFile('input/inputs/api.txt','utf8');
export async function tour(run,sizes=[[320,480],[390,640],[1440,900]],root='site'){
  let server = createServer(async(req,res)=>{
    const path = new URL(req.url,'http://localhost').pathname;
    const file=path.slice('/tools/af/'.length)||'index.html';
    try{
      if(!path.startsWith('/tools/af/'))throw Error('not found');
      const data=await readFile(root+'/'+file);
      res.writeHead(200,{'Content-Type':({'.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.html':'text/html'})[extname(file)]||'application/octet-stream'});
      res.end(data)
    }catch{res.writeHead(404);res.end()}
  }).listen(0,'127.0.0.1');
  await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port, url=origin+'/tools/af/';
  let browser;
  try{
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
    console.log('chromium',browser.version())
    for(const [width,height] of sizes) {
      let mobile = width<768;
      const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'en-US',serviceWorkers:'block',acceptDownloads:true});
      await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
      const errors=[];
      await context.route('**/*',r=>{const req=r.request().url(); if(req.startsWith(origin+'/')||/^(data:|blob:)/.test(req))return r.continue(); errors.push(req);return r.abort()});
      const page=await context.newPage();
      page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
      page.setDefaultTimeout(4000);
      const test=id=>page.getByTestId(id);
      const click=(el,options)=>mobile?el.tap(options):el.click(options);
      const shot=async label=>page.screenshot({path:'output/'+label+'-'+width+'.png'});
      const paste=async text=>{await page.evaluate(t=>navigator.clipboard.writeText(t),text);await page.keyboard.press('Control+v')};
      const committed=()=>page.evaluate(()=>window.__asciiflow__.getCommittedText());
      await page.goto(url);
      await test('export-button').waitFor();
      console.log('viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.clientWidth,document.documentElement.clientHeight,window.__asciiflow__.getCellSize()]));
      await page.locator('#logo-interstitial').waitFor({state:'hidden'});
      try{await run({page,context,mobile,width,height,click,test,paste,committed,shot,url})}
      catch(e){await shot('failure-'+Date.now());throw e}
      finally{await context.close()}
      assert.deepEqual(errors,[]);
    }
  }finally{if(browser)await browser.close();server.close()}
}
