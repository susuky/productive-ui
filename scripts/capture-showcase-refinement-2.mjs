import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const phase=process.argv[2],out='docs/reviews/v08/showcase/refinement-2';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const records=[];
try{
 for(const [width,height] of [[1440,900],[390,640],[320,568]]){
  const ctx=await browser.newContext({viewport:{width,height},locale:'en-GB',reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5840/studies/margin/');await page.locator('.book-card').last().waitFor();assert.equal(await page.locator('.book-card').count(),6);await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:join(out,phase+'-margin-'+width+'.png')});
  const margin=await page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect().toJSON();return{hero:r('.hero'),catalogue:r('#catalogue'),firstCover:r('.book-stage'),firstTitle:r('.book-title'),overflow:document.documentElement.scrollWidth-innerWidth};});
  await page.goto('http://127.0.0.1:5840/studies/festival/');await page.locator('.film-card').last().waitFor();assert.equal(await page.locator('.film-card').count(),6);
  await page.locator('.film-card [data-save="everyday"]').click();await page.locator('.film-card [data-save="letters"]').click();
  await page.locator('.site-header [data-view="plan"]').click();if(await page.locator('#feedback').isVisible())await page.locator('#feedback-close').click();await page.evaluate(()=>window.scrollTo(0,0));
  await page.locator('.plan-row').last().waitFor();assert.equal(await page.locator('.plan-row').count(),2);await page.screenshot({path:join(out,phase+'-afterimage-'+width+'.png')});
  const festival=await page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect().toJSON();return{heading:r('.plan-heading'),conflict:r('.conflict-panel'),rows:[...document.querySelectorAll('.plan-row')].map(e=>e.getBoundingClientRect().toJSON()),choices:[...document.querySelectorAll('.conflict-choice button')].map(e=>({text:e.textContent,...e.getBoundingClientRect().toJSON()})),overflow:document.documentElement.scrollWidth-innerWidth};});
  records.push({width,height,margin,festival,pageErrors:errors});await ctx.close();
 }
}finally{await browser.close();}
await writeFile(join(out,phase+'-geometry.json'),JSON.stringify(records,null,2)+'\n');console.log(JSON.stringify(records.map(r=>({width:r.width,marginFirstCoverY:r.margin.firstCover.top,marginFirstTitleY:r.margin.firstTitle.top,festivalRows:r.festival.rows.map(x=>({top:x.top,bottom:x.bottom})),errors:r.pageErrors}))));
