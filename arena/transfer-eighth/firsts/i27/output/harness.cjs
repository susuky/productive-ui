const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const root = path.resolve('site');
const prefix = '/tools/local/sqlime/';
const mimes = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.wasm':'application/wasm', '.png':'image/png', '.svg':'image/svg+xml', '.ico':'image/x-icon', '.sql':'text/plain'};
const server = http.createServer((req,res)=>{
  const url = new URL(req.url,'http://127.0.0.1').pathname;
  const file = path.resolve(root,decodeURIComponent(url.slice(prefix.length)) || 'index.html');
  if(!url.startsWith(prefix)||!file.startsWith(root+'/')||!fs.existsSync(file)) {res.writeHead(404); res.end();return}
  res.writeHead(200, {'Content-Type':mimes[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(res)
});
const log=(...args)=>console.log(new Date().toISOString(), ...args);
async function measure(p,label) {
 const size = await p.evaluate(()=>({ inner:[innerWidth,innerHeight], visual:[visualViewport.width,visualViewport.height], scale:visualViewport.scale, dpr:devicePixelRatio, touch:navigator.maxTouchPoints, doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]})); log(label,size);return size;
}
const shot=(p,id)=>p.screenshot({path:'output/'+id+'.png'});
async function run(test) {
 let browser,page;
 const outside=[], errors=[];
 try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port;
  const base=origin+prefix;
  log('serving',base);
  browser=await chromium.launch({headless:true});
  async function context(width=1440,height=900) {
   const ctx=await browser.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500});
   await ctx.route('**/*',r=>{const u=new URL(r.request().url()); if(u.origin===origin) return r.continue();outside.push(u.href);return r.abort()});
   ctx.on('page',p=>{page=p;p.setDefaultTimeout(3600);p.on('pageerror',e=>{log('pageerror',e);errors.push(e.message)})});
   return ctx;
  }
  await test({context,base});
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
  log('PASS', {outside,errors})
 }catch(e){console.error(e);process.exitCode=1;if(page&&!page.isClosed())await shot(page,'failure-'+Date.now()).catch(console.error)}
 finally {if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));log('stopped')}
}
module.exports={run,log,measure,shot,assert,fs,path};
