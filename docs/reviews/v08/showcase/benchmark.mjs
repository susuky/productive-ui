import {chromium} from 'playwright';
import fs from 'node:fs';import http from 'node:http';import path from 'node:path';import assert from 'node:assert/strict';
import {measureWorkspace} from '../../../../skills/productive-ui/scripts/measure-workspace.mjs';
import {auditInterface} from '../../../../skills/productive-ui/scripts/audit-interface.mjs';
const root=path.resolve('docs'),out=path.join(root,'reviews/v08/showcase');
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'};
const server=http.createServer((req,res)=>{
 let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),before=pathname.startsWith('/before/');if(before)pathname=pathname.slice(7);
 let p=path.join(root,pathname);if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');
 try{let bytes=before&&['.html','.css','.js'].includes(path.extname(p))?fs.readFileSync(path.join(out,'baseline-source',path.relative(root,p)+'.txt')):fs.readFileSync(p);res.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');res.end(bytes);}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const report={measured:new Date().toISOString(),browser:browser.version(),method:'Same 1440×900, 390×844 and 320×568 viewports; fresh contexts; initial scroll; 1× scale; reduced motion; local fonts settled. Before HTML/CSS/JS served from the saved v0.7 source snapshot, before v08 changes. Existing fixture data unchanged. Workspace meter uses explicit selectors.',baselineReference:'baseline-source/ saved before v08',measurements:[],journeys:[],audits:[],errors:[],externalVisualReferences:'unobserved: official MUBI Fest and Penguin discover search content read, no rendered reference comparison completed'};
const routes={home:'/',margin:'/studies/margin/',festival:'/studies/festival/',demo:'/demo/?scene=inbox&mode=after&embed=1',queue:'/arena/candidates/queue-productive-ui-v08-1/'};
const capture=async(p,name)=>p.screenshot({path:out+'/'+name+'.jpg',type:'jpeg',quality:90,animations:'disabled'});
try{
for(const [name,url] of Object.entries(routes)){
 for(const [size,viewport] of Object.entries({desktop:{width:1440,height:900},phone:{width:390,height:844},short:{width:320,height:568}})){
  for(const version of ['before','after']){
   const c=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>report.errors.push({name,size,version,message:e.message}));
   const route=version==='before'?(name==='queue'?url.replace('v08','v07'):url):url;
   await p.goto(base+(version==='before'?'/before':'')+route);await p.evaluate(()=>document.fonts.ready);
   const geometry=await p.evaluate(({name,version})=>{
    const rect=s=>{const el=document.querySelector(s);if(!el)return null;const r=el.getBoundingClientRect(),w=Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left)),h=Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top));return{top:r.top,bottom:r.bottom,width:r.width,height:r.height,visibleArea:w*h,fullyVisible:r.width>0&&r.height>0&&r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth};};
    const result={overflow:document.documentElement.scrollWidth-innerWidth};
    if(name==='home'){result.install=rect('.command-line');result.primaryProduct=rect(version==='before'?'.work-margin .piece-canvas img':'#stage-image');result.metricVisible=rect(version==='before'?'.work-foot>a':'.install-foot>a');}
    if(name==='margin'){result.search=rect('#search-wrap');result.heroCoverCount=[...document.querySelectorAll('.hero button:has(img)')].filter(el=>el.getClientRects().length).length;result.primaryCover=rect('.hero-book');}
    if(name==='festival'){result.firstAdd=rect('.film-card .save-button');result.primaryPoster=rect('.film-card .film-art');result.completeAddActions=[...document.querySelectorAll('.film-card .save-button')].filter(el=>{const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}).length;}
    if(name==='demo'){result.navigation=rect('.app-sidebar');result.readingPane=rect('.thread-content');}
    if(name==='queue'){result.queue=rect('#queue');result.inspector=rect('#detail');}
    return result;
   },{name,version});
   let workspace=null;if(name==='demo')workspace=await p.evaluate(measureWorkspace,{workspace:'.inbox-workspace',records:'.ticket',text:'.message'});if(name==='queue')workspace=await p.evaluate(measureWorkspace,{workspace:'#queue',records:'.record',text:'.record strong'});
   report.measurements.push({name,size,viewport,version,geometry,workspace});
   if(version==='after'){const audit=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24});report.audits.push({name,size,findings:audit.findings});await capture(p,'after-'+name+'-'+size);if(name==='margin'){for(const [selector,title]of [['.shelf-back','Rooms for Looking'],['.shelf-left','A Field Guide to Elsewhere'],['.hero-book','The Shape of a Quiet Day']]){await p.locator(selector).click({timeout:3000});assert.equal(await p.locator('#detail-title').textContent(),title);await p.locator('#close-dialog').click();}report.journeys.push({name:'Margin '+size+': all three hero covers open their own book by their visible control',passed:true});}}
   await c.close();
  }
 }
}
const c=await browser.newContext({viewport:{width:320,height:568},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true,reducedMotion:'reduce'}),p=await c.newPage();p.on('pageerror',e=>report.errors.push({journey:true,message:e.message}));
await p.goto(base+'/');await p.evaluate(()=>document.fonts.ready);
for(const [name,href]of [['festival','studies/festival/'],['stillwork','demo/?scene=inbox&mode=after&embed=1'],['margin','studies/margin/']]){
 await p.locator('.product-tabs [data-product='+name+']').click();assert.equal(await p.locator('#stage-link').getAttribute('href'),href);await p.waitForFunction(()=>document.getElementById('stage-image').complete&&document.getElementById('stage-image').naturalWidth>0);
}
await p.locator('[data-copy=install-command]').click();assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'npx skills add susuky/productive-ui --skill productive-ui');
const homeGeometry=await p.locator('.command-line').boundingBox();assert.ok(homeGeometry.y+homeGeometry.height<=568,'Copy and command are in short-phone first frame');await capture(p,'journey-home-copied-short');report.journeys.push({name:'Home: three product selectors load real artwork and correct destinations; installation Copy writes exact command; first-frame Copy at 320×568',passed:true});
for(const [size,viewport]of Object.entries({desktop:{width:1440,height:900},short:{width:320,height:568}})){
 const dc=await browser.newContext({viewport,acceptDownloads:true,reducedMotion:'reduce'}),d=await dc.newPage();d.on('pageerror',e=>report.errors.push({name:'demo-journey',size,message:e.message}));
 await d.goto(base+'/demo/?scene=inbox&mode=after&embed=1');if(size==='short')await d.locator('.ticket').first().click();
 await d.locator('#reply-text').fill('The revised launch plan is ready for Monday.');await d.locator('#send-reply').click();await d.reload();if(size==='short'&&!await d.locator('#reply-text').isVisible())await d.locator('.ticket').first().click();
 assert.ok((await d.locator('.sent-message').allTextContents()).join(' ').includes('revised launch plan'));await capture(d,'journey-demo-'+size+'-reply');
 await d.goto(base+'/demo/?scene=editor&mode=after&embed=1');if(size==='short')await d.locator('.note-row').first().click();
 await d.locator('#note-title').fill('Monday launch notes');await d.locator('#note-body').fill('# Launch checklist\n\nConfirm the import flow and share the revised date.');await d.locator('#save-note').click();await d.reload();if(size==='short'&&!await d.locator('#note-title').isVisible())await d.locator('.note-row').first().click();
 assert.equal(await d.locator('#note-title').inputValue(),'Monday launch notes');await d.locator('#preview-note').click();assert.ok((await d.locator('#document-preview').textContent()).includes('Confirm the import flow'));await capture(d,'journey-demo-'+size+'-editor');
 await d.goto(base+'/demo/?scene=analytics&mode=after&embed=1');await d.locator('#date-range').selectOption('7');const downloadPromise=d.waitForEvent('download');await d.locator('#export-data').click();const download=await downloadPromise;const csv=fs.readFileSync(await download.path(),'utf8');assert.equal(csv.trim().split(/\r?\n/).length,8);assert.ok(csv.includes('2026-11-25'));await capture(d,'journey-demo-'+size+'-analytics');
 report.journeys.push({name:'Stillwork '+size+': reply/send/reload; document edit/save/reload/preview; 7-day CSV with the actual missing observation',passed:true});
 await dc.close();
}
await c.close();assert.deepEqual(report.errors,[]);report.passed=true;
}catch(e){report.passed=false;report.failure=e.stack;process.exitCode=1;}
finally{report.finished=new Date().toISOString();fs.writeFileSync(out+'/benchmark.json',JSON.stringify(report,null,2));await browser.close();await new Promise(r=>server.close(r));console.log(JSON.stringify({passed:report.passed,measurements:report.measurements.length,journeys:report.journeys,audits:report.audits.map(a=>({name:a.name,size:a.size,findings:a.findings.length})),errors:report.errors,failure:report.failure},null,2));}
