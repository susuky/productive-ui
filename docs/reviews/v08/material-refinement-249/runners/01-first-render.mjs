import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const req=createRequire(resolve('package.json'));
const {chromium}=req('playwright');
const mod=req('@axe-core/playwright'), AxeBuilder=mod.default??mod.AxeBuilder;
const skill=resolve('.artifacts/material-refinement-249/candidate/skills/productive-ui');
const {auditInterface}=await import(pathToFileURL(resolve(skill,'scripts/audit-interface.mjs')));
const {measureWorkspace}=await import(pathToFileURL(resolve(skill,'scripts/measure-workspace.mjs')));
const {enlargeText,observeEnlargedText}=await import(pathToFileURL(resolve(skill,'scripts/text-enlargement.mjs')));
const out=resolve('evidence/v08/material-refinement-249/first-render');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
const reports=[];
async function save(name,value){await writeFile(resolve(out,name+'.json'),JSON.stringify(value,null,2)+'\n');}
async function settle(page){await page.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);});}
for(const viewport of [{width:1440,height:1000},{width:390,height:844},{width:320,height:640}]){
 for(const product of ['pickup','pottery']){
  for(const version of ['before','candidate']){
   const context=await browser.newContext({viewport}),page=await context.newPage(),errors=[];
   const name=version+'-'+product+'-'+viewport.width;
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:25070/'+version+'/'+product+'/material-preview.html');await settle(page);
   await page.screenshot({path:resolve(out,name+'.jpg'),quality:90,fullPage:false});
   const native=await page.evaluate(()=>({title:document.title,body:document.body.innerText,scrollWidth:document.documentElement.scrollWidth,width:innerWidth}));
   const audit=await page.evaluate(auditInterface,{root:'body'});
   const axe=await new AxeBuilder({page}).analyze();
   const metrics=await page.evaluate(measureWorkspace,{workspace:'.pui-workspace',records:'.pui-record',text:'.pui-record strong'});
   const summary={name,viewport,native,metrics,audit,axe:{violations:axe.violations,incomplete:axe.incomplete},errors};
   await save(name,summary);reports.push({name,errors,overflow:native.scrollWidth>viewport.width,findings:audit.findings.map(f=>f.code??f.id??f),axe:axe.violations.map(v=>v.id)});
   if(viewport.width===390){
    await page.evaluate(enlargeText,{factor:2,includeRoot:false});await settle(page);
    await page.screenshot({path:resolve(out,name+'-2x.jpg'),quality:90,fullPage:false});
    await page.locator('.pui-record').nth(1).click();
    if(version==='before')await page.locator('#edit').scrollIntoViewIfNeeded();
    await settle(page);
    await page.screenshot({path:resolve(out,name+'-2x-selected.jpg'),quality:90,fullPage:false});
    await save(name+'-2x',{observation:await page.evaluate(observeEnlargedText,'after-selection'),native:await page.evaluate(()=>({body:document.body.innerText,scrollWidth:document.documentElement.scrollWidth,width:innerWidth})),audit:await page.evaluate(auditInterface,{root:'body'}),errors});
   }
   await context.close();
  }
 }
}
await save('summary',reports);console.log(JSON.stringify(reports,null,2));await browser.close();
