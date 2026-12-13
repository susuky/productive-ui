import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
export {assert,fs};
export async function run(job,root='site'){
  const app=http.createServer((req,res)=>{
    const file=path.join(root,req.url.slice('/work/paper/'.length)||'index.html');
    if (!req.url.startsWith('/work/paper/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}
    res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'application/javascript','.json':'application/json','.css':'text/css'}[path.extname(file)]});res.end(fs.readFileSync(file));
  });
  await new Promise(res=>app.listen(0,'127.0.0.1',res));
  const origin='http://127.0.0.1:'+app.address().port;
  let browser;
  try{
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']});
    const client=async(width,height,pre)=>{
      const mobile=width<700;
      const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
      await ctx.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
      const p=await ctx.newPage();
      p.setDefaultTimeout(4200);
      p.on('pageerror',e=>console.error('PAGE ERROR',e.message));
      if(pre)await pre(p);
      await p.goto(origin+'/work/paper/');
      await p.waitForSelector('#paper [data-id]');
      console.log(await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,devicePixelRatio,navigator.language,navigator.maxTouchPoints]));
      return p;
    };
    await job(client);
  }finally{if(browser)await browser.close();app.closeAllConnections();app.close();}
}
