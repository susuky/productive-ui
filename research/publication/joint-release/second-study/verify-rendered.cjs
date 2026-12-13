const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
 const out = path.join(__dirname, 'live-browser'); await fs.mkdir(out, {recursive:true});
 const browser = await chromium.launch({headless:true});
 const result = {observedAt:new Date().toISOString(), revision:'543da208c8a86395319c2b352c7017fffb28dd7f', checks:[], errors:[]};
 try {
  for (const [width,height] of [[1440,900],[390,844],[320,568]]) {
   const ctx = await browser.newContext({viewport:{width,height},hasTouch:width<600}); const page=await ctx.newPage();
   page.on('pageerror',e=>result.errors.push(e.message));
   const response=await page.goto('https://susuky.github.io/productive-ui/arena/transfer-second-study.html',{waitUntil:'networkidle'});
   assert.equal(response.status(),200); assert.equal(await page.locator('h1').innerText(),'Revise, check, carry on');
   assert((await page.locator('body').innerText()).includes('The formal skill remains in use.'));
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.equal(overflow,0);
   await page.screenshot({path:path.join(out,'study-'+width+'.jpg'),type:'jpeg',quality:85});
   result.checks.push({page:'second-study',width,height,status:200,decisionVisible:true,overflow});await ctx.close();
  }
  const ctx=await browser.newContext({viewport:{width:1440,height:900}});const page=await ctx.newPage();
  page.on('pageerror',e=>result.errors.push(e.message));
  await page.goto('https://susuky.github.io/productive-ui/arena/?view=results&run=transfer2-r01',{waitUntil:'networkidle'});
  const images=await page.locator('img').evaluateAll(es=>es.map(e=>({src:e.currentSrc,loaded:e.complete&&e.naturalWidth>0})));
  const exact=images.filter(i=>i.src.includes('/543da208c8a86395319c2b352c7017fffb28dd7f/docs/arena/images/'));
  assert(exact.some(i=>i.loaded),'Expected a rendered preview from the deployed revision');
  await page.screenshot({path:path.join(out,'first-delivery.jpg'),type:'jpeg',quality:80});
  result.checks.push({page:'transfer2-r01',archivedImages:exact});
  await page.goto('https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-18/',{waitUntil:'networkidle'});
  const meta=await page.evaluate(()=>({title:document.title,canonical:document.querySelector('link[rel=canonical]')?.href,robots:[...document.querySelectorAll('meta[name=robots]')].map(e=>e.content)}));
  assert(meta.title.includes('Page Edge'));assert(meta.canonical.endsWith('/studies/plain-brief-bookshop/refinement-18/'));assert(!meta.robots.some(r=>r.includes('noindex')));
  result.checks.push({page:'Page Edge',...meta});await ctx.close();assert.equal(result.errors.length,0);
 }catch(e){result.failure=String(e.stack||e);process.exitCode=1}
 finally {await browser.close();result.completedAt=new Date().toISOString();await fs.writeFile(path.join(out,'result.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));}
})();
