import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';
import assert from 'node:assert/strict';
import path from 'node:path';

export const zh=JSON.parse(fs.readFileSync('input/inputs/catalogs/zh-Hant.json'));
export const fr=JSON.parse(fs.readFileSync('input/inputs/catalogs/fr.json'));
export async function run(fn){
  const server=http.createServer((req,res)=>{
    let file='site'+decodeURIComponent(req.url.replace(/^\/museum\/desk/,''));
    if(file.endsWith('/'))file+='index.html';
    if(!path.resolve(file).startsWith(path.resolve('site')+'/')||!fs.existsSync(file)){ res.writeHead(404); res.end(); return; }
    res.writeHead(200,{'content-type':({'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json'})[path.extname(file)]+'; charset=utf-8'});
    res.end(fs.readFileSync(file));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  const origin='http://127.0.0.1:'+server.address().port;
  const url=origin+'/museum/desk/';
  try{
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
    const errors=[];
    async function visit(w=1440,h=900){
      const context=await browser.newContext({viewport:{width:w,height:h},locale:'en-US',deviceScaleFactor:1,isMobile:w<=390,hasTouch:w<=390,serviceWorkers:'block'});
      await context.route('**/*',r=>(new URL(r.request().url()).origin===origin)?r.continue():(errors.push(r.request().url()),r.abort()));
      const p=await context.newPage();
      p.on('pageerror',e=>{console.error(e);errors.push(String(e))});
      p.setDefaultTimeout(3400);
      await p.goto(url);
      await p.waitForSelector('#rows li');
      console.log('CSS viewport',await p.evaluate(()=>[innerWidth,innerHeight]));
      return p;
    }
    console.log('Chromium',browser.version());
    await fn(visit,url);
    assert.deepEqual(errors,[]);
  } finally {await browser?.close(); server.close();}
}
export async function download(p,selector,file){
  const [download]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
  if(file)await download.saveAs(file);
  return JSON.parse(fs.readFileSync(await download.path(),'utf8'));
}
export const stored=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('gallery-desk/current-v1')));
export const snap=(p,name)=>p.screenshot({path:'output/'+name+'.png'});
