const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
(async()=>{
 const root=path.join(__dirname,'clean-original/asciiflow-original-site');
 const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');const file=path.join(root,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.map':'application/json'})[ext]||'application/octet-stream');res.end(await fs.promises.readFile(file));}catch(e){res.writeHead(404);res.end('missing');}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;const result={startedAt:new Date().toISOString(),origin,errors:[],failed:[],outside:[]};
 try{
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']});
 result.browser=browser.version();
 const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block'});
 await context.route('**/*',route=>{const url=route.request().url();if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();result.outside.push(url);return route.abort();});
 const page=await context.newPage();page.on('pageerror',e=>result.errors.push(String(e)));page.on('requestfailed',r=>result.failed.push({url:r.url(),failure:r.failure()}));
 await page.goto(origin+'/');const start=Date.now();await page.waitForTimeout(3500);
 result.waitMs=Date.now()-start;
 result.dom=await page.evaluate(()=>({title:document.title,viewport:[innerWidth,innerHeight],text:document.body.innerText.slice(0,2000),canvasCount:document.querySelectorAll('canvas').length,controls:[...document.querySelectorAll('button,[role=button]')].map(x=>({name:x.getAttribute('aria-label')||x.title||x.textContent,visible:!!x.getClientRects().length})).filter(x=>x.visible).slice(0,40)}));
 await page.screenshot({path:path.join(__dirname,'runtime-boot.png')});
 result.loaded=result.errors.length===0&&result.failed.length===0&&result.dom.canvasCount>0&&result.dom.controls.length>0;
 }catch(e){result.failure=String(e);result.loaded=false;}
 finally{if(browser)await browser.close();await new Promise(r=>server.close(r));result.closed=true;result.endedAt=new Date().toISOString();fs.writeFileSync(path.join(__dirname,'runtime-boot.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));}
 if(!result.loaded)process.exitCode=1;
})();
