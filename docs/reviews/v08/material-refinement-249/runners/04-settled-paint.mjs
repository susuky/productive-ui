import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const req=createRequire(resolve('package.json'));
const {chromium}=req('playwright'),am=req('@axe-core/playwright'),AxeBuilder=am.default??am.AxeBuilder;
const {auditInterface}=await import(pathToFileURL(resolve('.artifacts/material-refinement-249/candidate/skills/productive-ui/scripts/audit-interface.mjs')));
const out=resolve('evidence/v08/material-refinement-249/settled-paint');await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
const results=[];
const settle=page=>page.evaluate(async()=>{await document.fonts.ready;await Promise.all(document.getAnimations().map(animation=>animation.finished.catch(()=>{})));await new Promise(requestAnimationFrame);});
for(const width of [1440,390,320])for(const product of ['pickup','pottery']){
 const context=await browser.newContext({viewport:{width,height:width===1440?1000:width===390?844:640}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:25070/candidate/'+product+'/material-preview.html');
 await page.locator('.pui-record').nth(1).click();await page.locator('#edit-record').click();await page.locator('#edit button[type=submit]').click();await page.mouse.move(0,0);await settle(page);
 const name=product+'-'+width+'-applied';
 await page.screenshot({path:resolve(out,name+'.jpg'),quality:90});
 const local=await page.evaluate(auditInterface,{root:'body'}),axe=await new AxeBuilder({page}).analyze();
 const result={name,local,axe:{violations:axe.violations,incomplete:axe.incomplete},feedback:await page.locator('#feedback').evaluate(el=>({text:el.textContent,color:getComputedStyle(el).color,opacity:getComputedStyle(el).opacity})),errors};
 await writeFile(resolve(out,name+'.json'),JSON.stringify(result,null,2)+'\n');results.push({name,findings:local.findings,manual:local.manual,axe:axe.violations.map(v=>v.id),errors});
 if(width===390){
  await page.locator('#show-components').click();await page.locator('#check-sample').click();await settle(page);
  const name=product+'-hover-component-error';await page.screenshot({path:resolve(out,name+'.jpg'),quality:90});
  const local=await page.evaluate(auditInterface,{root:'#components-dialog'});
  const button=await page.locator('#check-sample').evaluate(el=>{const s=getComputedStyle(el);return {text:el.textContent,color:s.color,background:s.backgroundColor,filter:s.filter}});
  await writeFile(resolve(out,name+'.json'),JSON.stringify({local,button,errors},null,2)+'\n');results.push({name,findings:local.findings,manual:local.manual,button,errors});
 }
 await context.close();
}
await browser.close();await writeFile(resolve(out,'summary.json'),JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));
