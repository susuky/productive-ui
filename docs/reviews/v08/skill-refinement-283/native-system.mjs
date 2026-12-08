import fs from 'node:fs/promises';import path from 'node:path';import http from 'node:http';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const R='/home/nvidia/ping/productive-ui',D=R+'/docs/reviews/v08/skill-refinement-283',E=R+'/evidence/v08/skill-refinement-283/native-system';
import {spawn} from 'node:child_process';
const {chromium}=createRequire(R+'/package.json')('playwright');let browser,server,chrome,chromeExit,chromeLog;const results=[],errors=[];
const intent=JSON.parse(await fs.readFile(D+'/intent.json','utf8'));
async function grow(page){return page.evaluate(()=>{const rows=[...document.querySelectorAll('body,body *')].map(el=>{const c=getComputedStyle(el);return{el,font:parseFloat(c.fontSize),line:c.lineHeight,old:el.getAttribute('style')};});window.__grow283=rows;for(const r of rows){if(Number.isFinite(r.font))r.el.style.setProperty('font-size',r.font*2+'px','important');if(r.line.endsWith('px'))r.el.style.setProperty('line-height',parseFloat(r.line)*2+'px','important');}return rows.filter(r=>r.el.classList.contains('pui-record-main')).map(r=>({before:r.font,after:parseFloat(getComputedStyle(r.el).fontSize)}));});}
async function reset(page){await page.evaluate(()=>{for(const r of window.__grow283||[]){if(r.old===null)r.el.removeAttribute('style');else r.el.setAttribute('style',r.old);}delete window.__grow283;});}
try{
 await fs.mkdir(E,{recursive:true});
 server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://local');let file=path.resolve(D,'.'+decodeURIComponent(u.pathname));if(!file.startsWith(D+'/'))throw Error('path');if((await fs.stat(file)).isDirectory())file=path.join(file,'material-preview.html');res.setHeader('Content-Type',({'.html':'text/html;charset=utf-8','.css':'text/css','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'));res.end(await fs.readFile(file));}catch{res.statusCode=404;res.end('Not found');}});
 await new Promise(resolve=>server.listen(25720,'127.0.0.1',resolve));
 chromeLog=await fs.open(E+'/chrome.log','a');chrome=spawn('/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--remote-debugging-port=25721','--user-data-dir='+R+'/.artifacts/skill-refinement-283/native-system-profile','about:blank'],{stdio:['ignore',chromeLog.fd,chromeLog.fd]});chromeExit=new Promise(resolve=>chrome.once('exit',(code,signal)=>resolve({code,signal})));let endpoint;for(let i=0;i<100;i++){try{endpoint=await(await fetch('http://127.0.0.1:25721/json/version')).json();break;}catch{await new Promise(r=>setTimeout(r,100));}}assert.ok(endpoint);browser=await chromium.connectOverCDP(endpoint.webSocketDebuggerUrl);results.push({runtime:{browser:browser.version(),executable:'/usr/bin/google-chrome',spawned:true}});
 for(const phase of ['before','after']){
  const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();page.on('pageerror',e=>errors.push({phase,transport:'http',error:String(e)}));
  await page.goto('http://127.0.0.1:25720/'+phase+'/material-preview.html',{waitUntil:'networkidle'});
  for(const [label,width,height] of [['1440',1440,900],['390',390,844],['320',320,740],['200-390',390,844],['200-320',320,740]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(100);
   if(!await page.locator('#record-list').isVisible())await page.locator('#back-to-records').click();
   const text=label.startsWith('200')?await grow(page):[];await page.evaluate(()=>scrollTo(0,0));
   const metrics=await page.locator('.pui-record').evaluateAll(rows=>rows.map(row=>{const a=row.getBoundingClientRect(),main=row.querySelector('.pui-record-main'),b=main.getBoundingClientRect(),c=row.querySelector('.pui-record-side').getBoundingClientRect();return {row:{width:a.width,height:a.height},main:{width:b.width,height:b.height,top:b.top},side:{width:c.width,height:c.height,top:c.top},title:row.querySelector('strong').textContent,meta:main.querySelector('.pui-meta').textContent,value:row.querySelector('.pui-record-value').textContent};}));
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
   for(let i=0;i<metrics.length;i++){assert.equal(metrics[i].title,intent.examples[i].title);assert.equal(metrics[i].meta,intent.examples[i].meta);assert.equal(metrics[i].value,intent.examples[i].value);}
   if(phase==='after'){assert.equal(overflow,false);if(width<=390)for(const m of metrics)assert.ok(m.main.width>=200,'full narrow reading width');}
   await page.screenshot({path:E+'/'+phase+'-'+label+'.png',fullPage:false});results.push({phase,transport:'http',label,width,height,overflow,text,metrics});
   if(text.length)await reset(page);
  }
  await context.close();
  const fileContext=await browser.newContext({viewport:{width:390,height:844}}),filePage=await fileContext.newPage(),fileErrors=[];
  filePage.on('pageerror',e=>fileErrors.push(String(e)));filePage.on('console',m=>{if(m.type()==='error')fileErrors.push(m.text());});
  await filePage.goto(pathToFileURL(D+'/'+phase+'/material-preview.html').href,{waitUntil:'load'});await filePage.waitForTimeout(150);
  if(!await filePage.locator('#record-list').isVisible())await filePage.locator('#back-to-records').click();
  await filePage.locator('[data-record="1"]').click();await filePage.locator('#edit-record').click();await filePage.waitForTimeout(100);
  const open=await filePage.locator('#edit-dialog').evaluate(d=>d.open);const fileResult={phase,transport:'file',editorOpened:open,errors:fileErrors};
  if(phase==='before')assert.equal(open,false,'original module-CORS failure retained');
  if(phase==='after'){
   assert.equal(open,true);assert.deepEqual(fileErrors,[]);assert.equal(await filePage.locator('#edit-title').inputValue(),intent.examples[1].title);assert.equal(await filePage.locator('#edit-meta').inputValue(),intent.examples[1].meta);
   const revised=intent.examples[1].meta+'\n下一步：依完整原文持續工作。';await filePage.locator('#edit-meta').fill(revised);await filePage.locator('#edit button[type=submit]').click();await filePage.locator('#edit-record').click();assert.equal(await filePage.locator('#edit-meta').inputValue(),revised);fileResult.fullNativeEditEqual=true;
   await filePage.locator('#close-edit').click();await filePage.reload({waitUntil:'load'});await filePage.locator('[data-record="1"]').click();await filePage.locator('#edit-record').click();assert.equal(await filePage.locator('#edit-meta').inputValue(),intent.examples[1].meta);fileResult.previewReloadUsesAuthoredOriginal=true;
  }
  await filePage.screenshot({path:E+'/'+phase+'-file-native.png',fullPage:false});results.push(fileResult);await fileContext.close();
 }
 assert.deepEqual(errors,[]);await fs.writeFile(E+'/results.json',JSON.stringify({complete:true,matchedHttpPairs:5,fileNativePairs:1,results,errors},null,2)+'\n');console.log(JSON.stringify({complete:true,matchedPairs:6,errors}));
}catch(error){await fs.writeFile(E+'/failure.json',JSON.stringify({error:String(error),stack:error.stack,results,errors},null,2)+'\n');throw error;}
finally{if(browser){const closing=await browser.newBrowserCDPSession();try{await closing.send('Browser.close');}catch{}}if(chrome){const exit=await chromeExit;await fs.writeFile(E+'/chrome-exit.json',JSON.stringify(exit));assert.equal(exit.code,0);await chromeLog.close();}if(server)await new Promise(resolve=>server.close(resolve));}
