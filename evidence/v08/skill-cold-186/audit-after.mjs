import fs from 'node:fs';
import {createRequire} from 'node:module';
import {auditInterface} from './public-input/skills/productive-ui/scripts/audit-interface.mjs';
import {enlargeText,observeEnlargedText,restoreText} from './public-input/skills/productive-ui/scripts/text-enlargement.mjs';
const require=createRequire('/home/nvidia/ping/productive-ui/package.json');
const {chromium}=require('playwright');
const AxeBuilder=require('@axe-core/playwright').default;
const out=new URL('./',import.meta.url);
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']});
const summaries=[];
for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:320,height:568}]){
 const context=await browser.newContext({viewport,serviceWorkers:'block'});const page=await context.newPage();
 await page.goto('http://127.0.0.1:24384/after/');await page.waitForFunction(()=>document.querySelector('#quantity').value==='180');
 const name='after-'+viewport.width;
 const normal=await page.evaluate(auditInterface,{root:'#app',minTextPx:12,targetPx:24});
 const axe=await new AxeBuilder({page}).analyze();
 fs.writeFileSync(new URL(name+'-audit.json',out),JSON.stringify({viewport,normal,axe},null,2));
 summaries.push({name,findings:normal.findings,axe:axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}))});
 for(const includeRoot of [true,false]){
  const mode=name+'-text2-'+(includeRoot?'root':'fixed');
  const initial=await page.evaluate(enlargeText,{factor:2,includeRoot});
  const rendered=await page.evaluate(auditInterface,{root:'#app',minTextPx:12,targetPx:24});
  await page.screenshot({path:new URL(mode+'.png',out).pathname});
  await page.locator('#quantity').fill('300');await page.locator('#save').click();
  const post=await page.evaluate(observeEnlargedText,'after-save');
  const state=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,quantity:document.querySelector('#quantity').value,save:document.querySelector('#save-message').textContent}));
  fs.writeFileSync(new URL(mode+'.json',out),JSON.stringify({viewport,initial,rendered,post,state},null,2));summaries.push({mode,state,findings:rendered.findings});await page.evaluate(restoreText);
 }
 for(const includeRoot of [true,false]){
  await page.locator('#quantity').fill('300');await page.locator('#save').click();await page.locator('#compare').click();
  const mode=name+'-dialog-text2-'+(includeRoot?'root':'fixed');
  const initial=await page.evaluate(enlargeText,{factor:2,includeRoot});
  const rendered=await page.evaluate(auditInterface,{root:'#compare-dialog',minTextPx:12,targetPx:24});
  const axe=await new AxeBuilder({page}).analyze();
  await page.screenshot({path:new URL(mode+'.png',out).pathname});
  await page.locator('[data-quantity="420"]').click();await page.locator('#save').click();
  const post=await page.evaluate(observeEnlargedText,'after-choice-save');
  const state=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,quantity:document.querySelector('#quantity').value,save:document.querySelector('#save-message').textContent}));
  fs.writeFileSync(new URL(mode+'.json',out),JSON.stringify({viewport,initial,rendered,post,state,axe},null,2));summaries.push({mode,state,findings:rendered.findings,axe:axe.violations.map(v=>({id:v.id,impact:v.impact}))});await page.evaluate(restoreText);
 }
 await context.close();
}
await browser.close();
fs.writeFileSync(new URL('after-audit-summary.json',out),JSON.stringify(summaries,null,2));
console.log(JSON.stringify(summaries,null,2));
