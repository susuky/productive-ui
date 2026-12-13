import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

export async function run(fn) {
  const server = createServer(async (req,res)=>{
    try {
      const url = new URL(req.url, 'http://localhost');
      const filename = decodeURIComponent(url.pathname).replace(/^\/work\/md\//,'');
      if (!/^(site|input\/app|output)\//.test(filename) || filename.includes('..')) throw 'bad path';
      const data=await readFile(filename.endsWith('/')?filename+'index.html':filename);
      res.writeHead(200,{'Content-Type':({'html':'text/html','js':'text/javascript','css':'text/css','png':'image/png','woff2':'font/woff2','':'text/html'})[filename.split('.').pop()]||'text/plain'});
      res.end(data);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']});
    const root='http://127.0.0.1:'+server.address().port+'/work/md/';
    async function open(path='site/index.html',width=1300,height=760,touch=false){
      const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,acceptDownloads:true});
      const p=await context.newPage();
      p.setDefaultTimeout(3500);
      p.on('dialog',d=>d.accept());
      p.on('pageerror',e=>console.error('Page Error',e));
      p.on('requestfailed',r=>console.log('Network',r.url(),r.failure()));
      await p.route('**/*',route=>route.request().url().startsWith(root)?route.continue():route.abort());
      await p.goto(root+path);
      return p;
    }
    await fn(open,root,browser);
  }finally{await browser?.close();server.close()}
}
export async function upload(p,selector,filename) {
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),p.locator(selector).click()]);
  await chooser.setFiles(filename);
}
export async function download(p,selector,dest){
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator(selector).click()]);
  await dl.saveAs(dest);console.log(dl.suggestedFilename(),dest);
  return await readFile(dest,'utf8');
}
export async function shot(p,path){
  await p.screenshot({path:'output/'+path+'.png',animations:'disabled'});
}

