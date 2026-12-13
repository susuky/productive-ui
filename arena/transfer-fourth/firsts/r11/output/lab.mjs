import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { extname } from 'node:path';

export const fixture=JSON.parse(await readFile("input/samples/evening.json"));
export const key=fixture.format;
export async function run(fn){
  const server=createServer(async (req,res)=>{
    const path=req.url.slice('/desk/'.length).split('?')[0];
    const type={'.html':'text/html;charset=utf-8','.json':'application/json','.css':'text/css','.js':'text/javascript;charset=utf-8'}[extname(path)];
    try{
      if(!req.url.startsWith('/desk/')||!type||path.includes('..'))throw 0;
      const file=await readFile(path);
      res.writeHead(200,{'Content-Type':type}).end(file);
    }catch{res.writeHead(404).end();}
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  let browser;
  try{
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    const open=async(width=320,height=568,path='site/index.html',touch=true)=>{
      const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,locale:'zh-TW'});
      const page=await context.newPage();
      page.setDefaultTimeout(3000);page.on('pageerror',e=>console.error('pageerror',e.message));
      await page.goto('http://127.0.0.1:'+server.address().port+'/desk/'+path);
      return page;
    };
    await fn(open);
  }finally{await browser?.close();server.close()}
}
