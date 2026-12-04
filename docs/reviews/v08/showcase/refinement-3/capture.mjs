import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const project='/home/nvidia/ping/productive-ui';
const root=resolve(project,'docs/reviews/v08/showcase/refinement-3');
const out=resolve(project,'docs/reviews/v08/showcase/refinement-3');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const server=createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;if(path==='/favicon.ico'){res.writeHead(204);res.end();return;}const file=resolve(root,'.'+path+(path.endsWith('/')?'index.html':''));const body=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(body);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const report={observedAt:new Date().toISOString(),cases:[],pageErrors:[],failure:null};
const settled=async(page)=>{await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
const rect=async(locator)=>locator.evaluate(e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,text:e.textContent.trim(),font:getComputedStyle(e).fontSize};});
try{
 for(const phase of ['before','cards','after'])for(const [width,height] of [[1440,900],[390,640],[320,568]]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',deviceScaleFactor:1}),page=await ctx.newPage();page.on('pageerror',e=>report.pageErrors.push({phase,width,error:e.message}));
  const data={phase,viewport:{width,height},app:'margin'};
  const snap=async(name)=>{await settled(page);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'horizontal overflow');await page.screenshot({path:resolve(out,phase+'-margin-'+width+'-'+name+'.jpg'),quality:88});};
  await page.goto(base+'/'+phase+'/margin/');await settled(page);
  if(phase==='after'){for(const button of await page.locator('.hero [data-open]').all()){if(!await button.isVisible())continue;const expected=(await button.getAttribute('aria-label')).replace(/^Explore /,'');await button.click();assert.equal(await page.locator('#detail-title').textContent(),expected);await page.keyboard.press('Escape');}data.heroBooks='three actual opens passed';}
  data.entry={firstTitle:await rect(page.locator('#book-grid .book-title').first()),firstCover:await rect(page.locator('#book-grid .book-stage').first())};await snap('entry');
  await page.locator('#search-input').fill('Mara');await page.reload();await settled(page);
  assert.equal(await page.locator('#book-grid .book-card').count(),1);assert.equal(await page.locator('#search-input').inputValue(),'Mara');
  data.filtered={firstTitle:await rect(page.locator('#book-grid .book-title').first()),search:await rect(page.locator('#search-input')),heroVisible:await page.locator('#hero').isVisible()};await snap('filtered');
  await page.locator('#book-grid .book-stage').click();await settled(page);data.detail={title:await rect(page.locator('#detail-title')),description:await rect(page.locator('#detail-description')),save:await rect(page.locator('#detail-save'))};await snap('detail');
  await page.locator('#detail-save').click();await page.keyboard.press('Escape');await page.reload();assert.equal(await page.locator('#list-count').textContent(),'1');
  await page.locator('#list-nav').click();assert.equal(await page.locator('#book-grid .book-card').count(),1);
  await page.locator('#book-grid [data-save]').click();assert.equal(await page.locator('#list-count').textContent(),'0');
  await page.getByRole('button',{name:'Undo',exact:true}).click();await page.reload();assert.equal(await page.locator('#list-count').textContent(),'1');
  data.saveUndoReload='passed';report.cases.push(data);await ctx.close();
 }
 for(const phase of ['before','after'])for(const [width,height] of [[1440,900],[390,640],[320,568]]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',deviceScaleFactor:1}),page=await ctx.newPage();page.on('pageerror',e=>report.pageErrors.push({phase,width,error:e.message}));
  const data={phase,viewport:{width,height},app:'festival'};
  const snap=async(name)=>{await settled(page);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'horizontal overflow');await page.screenshot({path:resolve(out,phase+'-festival-'+width+'-'+name+'.jpg'),quality:88});};
  await page.goto(base+'/'+phase+'/festival/');await settled(page);
  data.entry={action:await rect(page.locator('#film-grid .save-button').first()),title:await rect(page.locator('#film-grid h3').first())};await snap('entry');
  const room=await page.locator('#room-filter option').nth(1).getAttribute('value');await page.locator('#room-filter').selectOption(room);await settled(page);
  data.filtered={room,count:await page.locator('#film-grid .film-card').count(),firstAction:await rect(page.locator('#film-grid .save-button').first()),firstTitle:await rect(page.locator('#film-grid h3').first())};await snap('filtered');
  await page.locator('#film-grid .film-open').first().click();await settled(page);data.detail={meta:await rect(page.locator('.detail-meta')),title:await rect(page.locator('#detail-title'))};await snap('detail');await page.keyboard.press('Escape');
  await page.locator('#room-filter').selectOption('all');await page.locator('#film-grid .save-button').nth(0).click();await page.locator('#film-grid .save-button').nth(1).click();
  await page.locator('.site-header [data-view="plan"]').click();await settled(page);assert.equal(await page.locator('.plan-row').count(),2);assert.match(await page.locator('.conflict-panel').textContent(),/30 min/);await snap('plan');
  data.plan={summary:await rect(page.locator('.plan-summary')),endTime:await rect(page.locator('.plan-time small').first())};
  await page.locator('[data-keep]').first().click();assert.equal(await page.locator('.plan-row').count(),1);await page.getByRole('button',{name:'Undo',exact:true}).click();await page.reload();assert.equal(await page.locator('.plan-row').count(),2);
  data.keepUndoReload='passed';report.cases.push(data);await ctx.close();
 }
 assert.deepEqual(report.pageErrors,[]);
}catch(e){report.failure={message:e.message,stack:e.stack};throw e;}
finally{await writeFile(resolve(out,'prototype-results.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(r=>server.close(r));}
console.log(JSON.stringify({cases:report.cases.length,pageErrors:report.pageErrors.length,output:out}));
