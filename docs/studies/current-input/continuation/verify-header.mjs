import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {auditInterface} from './input/productive-ui/scripts/audit-interface.mjs';
const root=new URL('.',import.meta.url).pathname;
const seed=JSON.parse(await fs.readFile(root+'baseline/entered-work.json','utf8'));
seed.origins[0].origin='http://127.0.0.1:5840';
const browser=await chromium.launch({headless:true}),report=[];
for (const viewport of [{width:390,height:664},{width:320,height:568},{width:390,height:500}]) {
 const context=await browser.newContext({viewport,storageState:seed});
 const page=await context.newPage();await page.goto('http://127.0.0.1:5840/studies/current-input/continuation/app/');
 const evidence=await page.evaluate(()=>{
  const logo=document.querySelector('.brand').getBoundingClientRect(),save=document.querySelector('#save-status');
  return {logo:{width:logo.width,height:logo.height},paintedSaveText:getComputedStyle(save,'::before').content,paintedSaveTextPx:parseFloat(getComputedStyle(save,'::before').fontSize),bodyOverflow:document.documentElement.scrollWidth-innerWidth};
 });
 assert(evidence.logo.width>=24&&evidence.logo.height>=44);assert(evidence.paintedSaveTextPx>=12);assert.equal(evidence.bodyOverflow,0);
 await page.screenshot({path:root+'evidence/after/entry-'+viewport.width+'x'+viewport.height+'.png'});
 report.push({viewport,actualPaint:evidence,audit:await page.evaluate(auditInterface),manualResolution:'The zero-size full save phrase is intentionally replaced by a 12px ::before short label; actual painted label inspected. Logo now has a 44px hit height.'});
 await context.close();
}
await browser.close();await fs.writeFile(root+'evidence/after/mobile-header-check.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
