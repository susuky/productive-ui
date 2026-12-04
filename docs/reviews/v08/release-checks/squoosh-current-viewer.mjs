import { chromium } from 'playwright';
import { mkdir,writeFile } from 'node:fs/promises';
const out='docs/reviews/v08/release-checks/squoosh-current-viewer';await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});const result={observations:[],errors:[]};
try{
 for(const width of [1440,390,320]){
  const page=await browser.newPage({viewport:{width,height:900}});page.on('pageerror',e=>result.errors.push(e.message));
  await page.goto('http://127.0.0.1:5840/studies/squoosh/');
  for(const [device,w,h] of [['desktop',1440,900],['phone',390,640],['short',320,360]]){
   if(await page.locator('#study-viewport').isVisible())await page.locator('#study-viewport').selectOption(device);else await page.locator(`[data-device=${device}]`).click();
   for(const phase of ['before','refined']){
    const button=page.locator(`[data-phase=${phase}]`);await button.focus();await page.keyboard.press('Space');
    const source=`v08/iteration-6/${phase==='before'?'before':'after'}-${w}x${h}-initial.jpg`;
    await page.waitForFunction(({source,w,h})=>{const image=document.querySelector('#study-image');return image.getAttribute('src')===source&&image.complete&&image.naturalWidth===w&&image.naturalHeight===h;},{source,w,h});
    const observed=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,capture:document.querySelector('#capture').textContent,link:document.querySelector('#study-image-link').getAttribute('href')}));
    if(observed.overflow||observed.link!==source)throw Error(JSON.stringify({width,device,phase,...observed}));
    result.observations.push({width,device,phase,...observed});
   }
  }
  await page.screenshot({path:`${out}/page-${width}.png`});await page.close();
 }
 if(result.errors.length)throw Error(result.errors.join('\n'));
}finally{await browser.close();await writeFile(`${out}/checks.json`,JSON.stringify(result,null,2)+'\n');}
console.log(JSON.stringify({observations:result.observations.length,pageErrors:result.errors.length}));
