import http from 'node:http';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
import {extname} from 'node:path';
import assert from 'node:assert/strict';
const fixture=readFileSync('input/inputs/api.txt','utf8');
const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png'};
export async function exercise(test,sizes=[[1440,900],[390,640],[320,480]]){
 const server=http.createServer((req,res)=>{
   const path=req.url.replace(/^\/work\/af\//,'')||'index.html';
   try{
    if(path.includes('..')||path.startsWith('/'))throw Error();
    const data=readFileSync(path.startsWith('sample-')?'output/'+path:'site/'+path);
    res.writeHead(200,{'content-type':mime[extname(path)]||'text/plain'}).end(data);
   }catch{res.writeHead(404).end()}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const url=origin+'/work/af/';
 let b;
 try{
 b=await chromium.launch({headless:true,args:['--disable-gpu'],executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
 console.log(b.version());
 await Promise.all(sizes.map(async([width,height])=>{
  const mobile=width<500;
  const ctx=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'en-US',serviceWorkers:'block',permissions:['clipboard-write','clipboard-read']});
  const errors=[];
  await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():(errors.push('external '+r.request().url()),r.abort()));
  const p=await ctx.newPage();
  p.setDefaultTimeout(3600);
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);
  await p.locator('#ascii-canvas').waitFor();
  await p.locator('#logo-interstitial').waitFor({state:'hidden',timeout:5500});
  const id=x=>p.getByTestId(x);
  const click=async x=>mobile?x.tap():x.click();
  const shot=name=>p.screenshot({path:'output/'+name+'-'+width+'.png'});
  const paste=async value=>{
    await p.evaluate(s=>navigator.clipboard.writeText(s),value);
    await p.keyboard.press('Control+v');
  };
  const read=()=>p.evaluate(()=>navigator.clipboard.readText());
  const current=()=>p.evaluate(()=>window.__asciiflow__.getCommittedText());
  console.log(await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.clientWidth,document.documentElement.clientHeight,window.__asciiflow__.getCellSize()]));
  try{
    await test({p,id,click,shot,paste,read,current,fixture,width,height,mobile,url,ctx,assert});
    assert.deepEqual(errors,[]);
  }catch(e){await shot('failure-'+Date.now());console.log(errors);throw e}
  await ctx.close();
 }));
 }finally{if(b)await b.close();server.close()}
}
