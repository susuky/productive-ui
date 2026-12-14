import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {chromium} from 'playwright';
export async function run(action,root='site'){
  const srv=http.createServer(async (req,res)=>{
    let url=req.url.slice(1).split('?')[0]||'index.html';
    try{let data=await readFile(root+'/'+url);res.setHeader('Content-type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json'})[extname(url)]||'text/plain');res.end(data)}catch{res.statusCode=404;res.end()}
  })
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  let browser;
  try {
    const origin='http://127.0.0.1:'+srv.address().port;
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
    const page=async (width,height,path='')=>{
      const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<720,hasTouch:width<720,serviceWorkers:'block'});
      await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
      const p=await ctx.newPage();p.setDefaultTimeout(3500);
      p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
      await p.goto(origin+'/'+path);
      console.log('Viewport',await p.evaluate(()=>[innerWidth,innerHeight]));
      return p
    };
    await action(page,origin);
  }finally{await browser?.close();srv.closeAllConnections();srv.close()}
}
