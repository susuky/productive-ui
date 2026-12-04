import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const out='docs/studies/squoosh/v08/iteration-4';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-dev-shm-usage']});
const results=[];
try {
 for(const [width,height] of [[1440,900],[390,640],[320,568]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'}),page=await context.newPage();
  const record={viewport:[width,height],images:[],errors:[]};results.push(record);page.on('pageerror',e=>record.errors.push(e.message));
  await page.goto('http://127.0.0.1:5840/studies/squoosh/');await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>document.querySelector('#study-image').complete&&document.querySelector('#study-image').naturalWidth>0);
  record.overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.equal(record.overflow,0);
  await page.screenshot({path:out+'/study-'+width+'.jpg',type:'jpeg',quality:85,animations:'disabled'});
  for(const [device,imageWidth] of [['desktop',1440],['phone',390],['short',320]]){
   if(width<760)await page.locator('#study-viewport').selectOption(device);else await page.locator('[data-device="'+device+'"]').click();
   for(const phase of ['before','refined']){
    await page.locator('[data-phase="'+phase+'"]').press('Enter');
    const expected='v08/iteration-4/'+(phase==='before'?'before':'after')+'-'+imageWidth+'-initial.jpg';
    await page.waitForFunction(expected=>{const image=document.querySelector('#study-image');return image.getAttribute('src')===expected&&image.complete&&image.naturalWidth>0},expected);
    assert.equal(await page.locator('#study-image-link').getAttribute('href'),expected);
    record.images.push({device,phase,src:expected,naturalWidth:await page.locator('#study-image').evaluate(e=>e.naturalWidth)});
   }
  }
  assert.equal(record.errors.length,0);await context.close();
 }
 await fs.writeFile(out+'/study-check.json',JSON.stringify({passed:true,cases:results},null,2)+'\n');console.log('Study comparison: all three viewports, six exact images each, keyboard version switching; no page errors or overflow.');
} catch(error){await fs.writeFile(out+'/study-check-failure.txt',error.stack+'\n');throw error;}
finally{await browser.close();}
