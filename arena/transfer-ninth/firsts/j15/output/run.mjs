import fs from 'node:fs';
import {createServer} from 'node:http';
import {chromium} from 'playwright';
const types = {js:'text/javascript',html:'text/html',css:'text/css',woff2:'font/woff2',svg:'image/svg+xml',png:'image/png'};
const mount='/work/drawing/';
export const api=fs.readFileSync('input/inputs/api.txt','utf8');
export const sizes=[{width:1440,height:900},{width:320,height:480},{width:390,height:640}];
export async function serve(test) {
 const server=createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost').pathname;
  const name=u.slice(mount.length)||'index.html';
  if (!u.startsWith(mount)||!fs.existsSync('site/'+name)) return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':types[name.split('.').pop()]||'text/plain'});
  fs.createReadStream('site/'+name).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+mount;
 const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu'],headless:true});
 try {
  console.log(browser.version());
  async function open(viewport) {
   const isMobile=viewport.width<600;
   const ctx=await browser.newContext({viewport,locale:'en-US',deviceScaleFactor:1,isMobile,hasTouch:isMobile,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
   await ctx.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
   const page=await ctx.newPage(); page.setDefaultTimeout(3400);
   page.on('pageerror',error=>console.error('pageerror',error)); 
   await page.goto(url);
   await page.getByTestId('export-button').waitFor();
   console.log(await page.evaluate(()=>({url:location.pathname,viewport:[innerWidth,innerHeight],loaded:window.__asciiflow__.getCommittedText()})));
   return page;
  }
  await test(open,url);
 }finally{await browser.close();server.close()}
}
export async function paste(p,text){
 await p.evaluate(t=>navigator.clipboard.writeText(t),text);
 await p.keyboard.press('Control+v');
}
export async function shot(p,name){await p.screenshot({path:'output/'+name+'.png'})}
export async function ready(p){await p.locator('#logo-interstitial').waitFor({state:'hidden',timeout:5000})}
