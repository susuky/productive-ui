import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {chromium} from 'playwright';
import {auditInterface} from '../skills/productive-ui/scripts/audit-interface.mjs';
import {measureWorkspace} from '../skills/productive-ui/scripts/measure-workspace.mjs';
const root=path.resolve('docs/studies/margin'),out=path.join(root,'v07');
const report={started:new Date().toISOString(),viewports:[],journeys:[],audits:[],errors:[]};
const server=http.createServer((req,res)=>{
  let file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  try{res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const shot=(p,name,fullPage=false)=>p.screenshot({path:path.join(out,name+'.jpg'),quality:90,fullPage,animations:'disabled'});
const card=(p,id)=>p.locator('#book-grid [data-open="'+id+'"]').first();
const count=async(p,n)=>assert.equal(await p.locator('#book-grid .book-card').count(),n);
const close=async p=>{await p.locator('#close-dialog').click();await p.waitForFunction(()=>!document.getElementById('book-dialog').open);};
const dismiss=async p=>{if(await p.locator('#toast').isVisible())await p.locator('#toast-close').click();};
async function open(viewport){const context=await browser.newContext({viewport,deviceScaleFactor:1});const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));await page.goto(base);await page.evaluate(()=>document.fonts.ready);return{context,page};}
async function audit(p,state,root='body'){const r=await p.evaluate(auditInterface,{root,minTextPx:12,targetPx:24});report.audits.push({state,...r});assert.deepEqual(r.findings,[],state+' interface findings');}
try{
  for(const [name,viewport]of Object.entries({desktop:{width:1440,height:1000},phone:{width:390,height:844},'phone-short':{width:360,height:640},'phone-narrow':{width:320,height:576}})){
    const{context,page:p}=await open(viewport);await count(p,6);await audit(p,name+' home');
    const geometry=await p.evaluate(()=>{const rect=id=>{const r=document.getElementById(id).getBoundingClientRect();return{top:r.top,bottom:r.bottom,width:r.width,height:r.height};};return{catalogue:rect('catalogue'),search:rect('search-wrap'),overflow:document.documentElement.scrollWidth-innerWidth};});
    report.viewports.push({name,viewport,geometry});await shot(p,'after-'+name+'-home',name==='desktop'||name==='phone');
    if(name==='desktop'){
      const clip=await p.evaluate(()=>{const a=document.querySelector('.hero-art').getBoundingClientRect(),b=document.querySelector('.hero-note').getBoundingClientRect();return{x:Math.floor(a.left),y:Math.floor(a.top-8),width:Math.ceil(b.right-a.left),height:Math.ceil(a.height+16)};});
      await p.screenshot({path:path.join(out,'home-feature.jpg'),quality:94,clip,animations:'disabled'});
    }
    if(name==='phone-short')assert.ok(geometry.search.bottom<=viewport.height,'Search is exposed in the short-phone first frame');
    if(name.startsWith('phone')){
      await p.locator('.hero-book').click();await audit(p,name+' detail','#book-dialog');
      const actions=await p.evaluate(()=>['close-dialog','detail-previous','detail-next','detail-save'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return{id,top:r.top,bottom:r.bottom,visible:r.top>=0&&r.bottom<=innerHeight};}));
      assert.ok(actions.every(a=>a.visible),'Detail navigation and save stay in view');report.journeys.push({name:name+' reachable detail actions',actions});
      await shot(p,'after-'+name+(name==='phone'?'-shelves-detail':'-detail'));await p.locator('#detail-save').click();assert.equal(await p.locator('#detail-save').getAttribute('aria-pressed'),'true');
      await close(p);await dismiss(p);await p.locator('#list-nav').click();await count(p,1);assert.equal(await p.locator('#filters').isVisible(),false);
      await shot(p,'after-'+name+'-one-book');await p.reload();assert.equal(await p.locator('#list-count').textContent(),'1');
      await p.locator('#review-list').click();assert.equal(await p.locator('#detail-title').textContent(),'The Shape of a Quiet Day');await close(p);
      report.journeys.push({name:name+' save, one-book list, reload and review',passed:true});
    }
    await context.close();
  }
  const{context,page:p}=await open({width:1440,height:1000});
  for(const id of ['quiet-day','rooms','elsewhere']){await p.locator('[data-save="'+id+'"]').click();await dismiss(p);}
  assert.equal(await p.locator('#list-count').textContent(),'3');await p.locator('#list-nav').click();await count(p,3);
  assert.deepEqual(await p.locator('#filters button').allTextContents(),['All','Essays','Art','Travel']);await audit(p,'desktop saved list');await shot(p,'after-desktop-list',true);
  report.savedListMeasurement=await p.evaluate(measureWorkspace,{workspace:'#catalogue',records:'.book-card',text:'.book-title'});
  await p.locator('#search-input').fill('June');await count(p,1);assert.equal(await p.locator('.book-card').getAttribute('data-book'),'elsewhere');await p.locator('#clear-search').click();
  await p.locator('[data-category=Art]').click();await p.locator('#search-input').fill('Theo');await p.locator('#shelves-nav').click();await count(p,6);assert.equal(await p.locator('#search-input').inputValue(),'');
  await p.locator('#list-nav').click();await count(p,1);assert.equal(await p.locator('#search-input').inputValue(),'Theo');assert.equal(await p.locator('[data-category=Art]').getAttribute('aria-pressed'),'true');
  await p.reload();await count(p,1);assert.equal(await p.locator('#search-input').inputValue(),'Theo');await p.locator('#clear-search').click();await p.locator('[data-category=All]').click();
  await card(p,'quiet-day').click();assert.equal(await p.evaluate(()=>document.activeElement.id),'close-dialog');await audit(p,'desktop active detail','#book-dialog');await shot(p,'after-desktop-detail');
  await p.locator('#detail-next').click();assert.equal(await p.locator('#detail-title').textContent(),'Rooms for Looking');await p.locator('#detail-next').click();assert.equal(await p.locator('#detail-title').textContent(),'A Field Guide to Elsewhere');
  assert.equal(await p.locator('#detail-next').isDisabled(),true);assert.equal(await p.evaluate(()=>document.activeElement.id),'detail-previous');
  await p.locator('#detail-save').click();assert.equal(await p.locator('#detail-position').textContent(),'Removed');assert.equal(await p.locator('#detail-save').getAttribute('aria-pressed'),'false');
  await p.locator('#toast-action').click();assert.equal(await p.locator('#detail-save').getAttribute('aria-pressed'),'true');assert.equal(await p.evaluate(()=>document.activeElement.id),'detail-save');
  await p.locator('#toast-close').click();assert.equal(await p.evaluate(()=>document.activeElement.id),'detail-save');
  for(let i=0;i<10;i++){await p.keyboard.press('Tab');assert.ok(await p.evaluate(()=>document.getElementById('book-dialog').contains(document.activeElement)),'Detail contains keyboard focus');}
  await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.getElementById('book-dialog').open&&document.activeElement.dataset.open==='elsewhere');assert.equal(await p.evaluate(()=>document.activeElement.dataset.open),'elsewhere');
  await p.reload();assert.equal(await p.locator('#list-count').textContent(),'3');assert.match(await p.locator('#review-list').textContent(),/Continue review/);
  await p.locator('#review-list').click();assert.equal(await p.locator('#detail-title').textContent(),'A Field Guide to Elsewhere');assert.equal(await p.locator('#detail-position').textContent(),'3 of 3');await close(p);
  await p.goForward();await p.waitForFunction(()=>document.getElementById('book-dialog').open);assert.equal(await p.locator('#detail-title').textContent(),'A Field Guide to Elsewhere');await close(p);
  report.journeys.push({name:'Desktop save, independent filter contexts, reload, sequential review, endpoint focus, remove/undo, Escape, resume and browser Forward',passed:true});
  for(const id of ['quiet-day','rooms']){await p.locator('[data-save="'+id+'"]').click();await dismiss(p);}
  await count(p,1);assert.equal(await p.locator('#filters').isVisible(),false);await p.locator('[data-save=elsewhere]').click();await count(p,0);assert.equal(await p.locator('#empty-state').isVisible(),true);
  await p.locator('#toast-action').click();await count(p,1);await dismiss(p);await p.locator('[data-save=elsewhere]').click();await dismiss(p);await p.locator('#empty-action').click();await count(p,6);
  await p.locator('#search-input').fill('unfindable-title-xyz');await count(p,0);assert.equal(await p.locator('#empty-state').isVisible(),true);await p.locator('#empty-action').click();await count(p,6);assert.equal(await p.evaluate(()=>document.activeElement.id),'search-input');
  report.journeys.push({name:'Last-book removal, undo, empty-list recovery and no-results recovery',passed:true});await context.close();
  const mobile=await open({width:390,height:844});
  for(const id of ['quiet-day','rooms','elsewhere']){await mobile.page.locator('[data-save="'+id+'"]').click();await dismiss(mobile.page);}
  await mobile.page.locator('#list-nav').click();await shot(mobile.page,'after-phone-list',true);await card(mobile.page,'quiet-day').click();await shot(mobile.page,'after-phone-detail');await mobile.page.locator('#detail-next').click();await mobile.page.locator('#detail-next').click();
  assert.equal(await mobile.page.evaluate(()=>document.activeElement.id),'detail-previous');await shot(mobile.page,'after-phone-review');await close(mobile.page);await mobile.context.close();
  const failure=await open({width:360,height:640});
  await failure.page.evaluate(()=>{const original=Storage.prototype.setItem;window.failListWrite=true;Storage.prototype.setItem=function(k,v){if(window.failListWrite&&k==='margin-reading-list')throw new DOMException('Quota exceeded','QuotaExceededError');return original.call(this,k,v);};});
  await failure.page.locator('.hero-book').click();await failure.page.locator('#detail-save').click();assert.equal(await failure.page.locator('#detail-save').getAttribute('aria-pressed'),'false');assert.equal(await failure.page.locator('#list-count').textContent(),'0');
  assert.match(await failure.page.locator('#toast-message').textContent(),/couldn’t be saved/);assert.equal(await failure.page.locator('#toast-action').textContent(),'Try again');await shot(failure.page,'after-phone-storage-failure');
  const toastBounds=await failure.page.locator('#toast').boundingBox(),saveBounds=await failure.page.locator('#detail-save').boundingBox();
  assert.ok(toastBounds.y>=saveBounds.y+saveBounds.height || toastBounds.y+toastBounds.height<=saveBounds.y,'Failure feedback leaves Save visible and clickable');
  await failure.page.evaluate(()=>window.failListWrite=false);await failure.page.locator('#toast-action').click();assert.equal(await failure.page.locator('#detail-save').getAttribute('aria-pressed'),'true');
  assert.deepEqual(await failure.page.evaluate(()=>JSON.parse(localStorage.getItem('margin-reading-list'))),['quiet-day']);await failure.page.locator('#toast-close').click();assert.equal(await failure.page.evaluate(()=>document.activeElement.id),'detail-save');await close(failure.page);await failure.page.reload();assert.equal(await failure.page.locator('#list-count').textContent(),'1');await failure.context.close();
  report.journeys.push({name:'Failed storage write preserves unsaved state; retry, focus and persisted success',passed:true});
  const offline=await browser.newContext({viewport:{width:390,height:844},offline:true});const f=await offline.newPage(),network=[];
  f.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});f.on('pageerror',e=>report.errors.push(e.message));
  await f.goto('file://'+path.join(root,'index.html'));await f.evaluate(()=>document.fonts.ready);await count(f,6);await f.locator('#search-input').fill('Iris Hale');await count(f,1);await card(f,'lightkeeper').click();await f.locator('#detail-save').click();await close(f);await dismiss(f);await f.locator('#list-nav').click();await f.reload();await count(f,1);assert.equal(await f.locator('#list-count').textContent(),'1');assert.deepEqual(network,[]);await offline.close();
  report.journeys.push({name:'Offline file launch, local fonts/covers, author search, detail, save and reload; zero HTTP(S) requests',passed:true});
  assert.deepEqual(report.errors,[]);report.passed=true;
}catch(error){report.passed=false;report.failure=error.stack;throw error;}finally{
  report.finished=new Date().toISOString();fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify(report,null,2));await browser.close();await new Promise(r=>server.close(r));
  console.log(JSON.stringify({passed:report.passed,journeys:report.journeys.length,audits:report.audits.length,errors:report.errors,report:'docs/studies/margin/v07/verification.json'},null,2));
}
