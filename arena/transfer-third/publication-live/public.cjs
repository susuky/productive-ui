const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const revision='d0585005de4c79af65d45056f4c01163afa5c520',base='https://susuky.github.io/productive-ui/',report={revision,observedAt:new Date().toISOString(),http:[],cards:[],images:[],errors:[]};
 const routes=['arena/transfer-third-study.html','arena/task-kitchen-batch.html','arena/task-room-ledger.html','arena/task-json-notes.html','sitemap.xml'];
 for(const route of routes){const response=await fetch(base+route),text=await response.text();assert.equal(response.status,200);if(route==='arena/transfer-third-study.html'){assert(text.includes('<th>Overall</th>'));assert(text.includes('Keep the current release.'));}if(route==='sitemap.xml')for(const s of routes.slice(0,4))assert(text.includes(s));report.http.push({route,status:response.status,bytes:Buffer.byteLength(text)});}
 const browser=await chromium.launch({headless:true});
 try{
  for(const [width,height] of [[1440,900],[390,844],[320,480]]){
   const context=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500});
   const page=await context.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>report.errors.push(e.message));
   for(const [id,badge,score] of [['r08','Needs repair','11 / 12'],['r20','Needs repair','12 / 12'],['r30','Needs repair','12 / 12'],['r24','Passed','12 / 12']]){
    await page.goto(base+'arena/?view=results&run=transfer3-'+id);
    await page.waitForFunction(id=>document.querySelector('#run-content .meta')?.innerText.includes('transfer3-'+id),id);
    const actual=await page.locator('#run-content .score .badge').innerText();
    const total=await page.locator('#run-content .score strong').innerText();
    const runText=await page.locator('#run-select').evaluate(s=>s.selectedOptions[0].textContent);
    assert.equal(actual,badge);assert.equal(total,score);assert(runText.startsWith('transfer3-'+id+' · '));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    report.cards.push({width,id,badge:actual,score:total,runText});
    if(id==='r20')await page.screenshot({path:path.join(__dirname,'live-'+width+'-'+id+'.png')});
   }
   await page.goto(base+'arena/?view=blind&task=json-notes');
   await page.locator('#blind-viewport').selectOption('short');await page.locator('#blind-state').selectOption('active');
   await page.waitForFunction(()=>document.querySelectorAll('#pair img').length===2&&[...document.querySelectorAll('#pair img')].every(x=>x.complete&&x.naturalWidth>0));
   const images=await page.locator('#pair img').evaluateAll(list=>list.map(x=>({src:x.src,width:x.naturalWidth,height:x.naturalHeight})));
   for(const img of images){assert(img.src.includes(revision));assert(img.src.includes('/docs/arena/images/transfer-third/'));}
   report.images.push({width,images});await page.screenshot({path:path.join(__dirname,'live-'+width+'-blind.png')});
   await context.close();
  }
 }finally{await browser.close();fs.writeFileSync(path.join(__dirname,'public.json'),JSON.stringify(report,null,2)+'\n');}
 assert.equal(report.errors.length,0);
 console.log(JSON.stringify({http:report.http.length,cards:report.cards.length,imagePairs:report.images.length,errors:report.errors}));
})().catch(e=>{console.error(e.stack);process.exitCode=1});
