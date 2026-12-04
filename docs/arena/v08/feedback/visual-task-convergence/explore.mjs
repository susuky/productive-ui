import { chromium } from '/tmp/productive-ui-review.h69y5U/node_modules/playwright/index.mjs';
import { createServer } from 'node:http';
import { readFile,writeFile,mkdir,copyFile } from 'node:fs/promises';
import path from 'node:path';
const root=path.dirname(new URL(import.meta.url).pathname),evidence=path.join(root,'evidence'),view='/home/nvidia/ping/productive-ui/.artifacts/v08/queue-converged-view';
const server=createServer(async(req,res)=>{try{const f=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'')||'index.html');res.setHeader('Content-Type',f.endsWith('.html')?'text/html':f.endsWith('.png')?'image/png':'application/octet-stream');res.end(await readFile(f))}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const results=[];
async function snap(p,n){await p.screenshot({path:path.join(evidence,n+'.png')});await copyFile(path.join(evidence,n+'.png'),path.join(view,n+'.png'));}
try {
 for(const type of ['split','inline']){
  for(const size of ['desktop','phone']){
   const context=await browser.newContext({viewport:size==='desktop'?{width:1440,height:900}:{width:390,height:640},deviceScaleFactor:1});
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.goto(url+'/explorations/'+type+'.html');
   if(type==='split'){
    if(size==='desktop')await page.locator('[data-filter="blocked"]').click();else await page.locator('#status-filter').selectOption('blocked');
    await snap(page,'explore-'+type+'-'+size+'-queue');
    await page.locator('[data-id="REL-107"]').click();await snap(page,'explore-'+type+'-'+size+'-active');
    await page.locator('#owner').selectOption('Mina');await page.getByRole('button',{name:'Save changes',exact:true}).click();
    results.push({type,size,save:await page.locator('#save-state').innerText(),errors});
   } else {
    await snap(page,'explore-'+type+'-'+size+'-active');
    await page.locator('details').first().locator('select').selectOption('Mina');await page.locator('details').first().getByRole('button',{name:'Save changes'}).click();
    results.push({type,size,save:await page.locator('.feedback').first().innerText(),errors});
   }
   await context.close();
  }
 }
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.setContent('<style>body{margin:0;display:grid;place-items:center;background:#f6f8fc;height:100vh}img{max-width:100%;max-height:100%}</style><img src="'+url+'/evidence/reference-linear-triage.png">');
 await page.locator('img').evaluate(img=>img.decode());await snap(page,'reference-linear-triage-view');
 await page.setViewportSize({width:1440,height:1000});
 await page.setContent('<style>body{font:16px system-ui;background:#e9edf3;margin:20px}main{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}img{width:100%}h2{font-size:18px}section{min-width:0}</style><main>'+[['Baseline','before-desktop-active'],['Split candidate','explore-split-desktop-active'],['Inline candidate','explore-inline-desktop-active']].map(([name,file])=>'<section><h2>'+name+'</h2><img src="'+url+'/evidence/'+file+'.png"></section>').join('')+'</main><main>'+[['Baseline','before-phone-active'],['Split candidate','explore-split-phone-active'],['Inline candidate','explore-inline-phone-active']].map(([name,file])=>'<section><h2>'+name+'</h2><img style="width:195px" src="'+url+'/evidence/'+file+'.png"></section>').join('')+'</main>');
 await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));await snap(page,'exploration-thumbnails');
 await writeFile(path.join(evidence,'exploration-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
} finally {await browser.close();server.close();}
