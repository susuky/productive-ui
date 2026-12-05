import { chromium } from 'playwright';
import { measureWorkspace as before } from './before.mjs';
import { measureWorkspace as after } from '../../../../../skills/productive-ui/scripts/measure-workspace.mjs';
import { writeFile } from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const results=[];
await page.goto('http://127.0.0.1:5840/studies/squoosh/v08/iteration-10/meter-inline-fixture.html');
for(const [name,fn] of [['before',before],['after',after]]) {
 try {results.push({name,result:await page.evaluate(fn,{workspace:'#workspace'})});}
 catch(e){results.push({name,error:e.message});}
}
await page.locator('file-drop').evaluate(el=>{el.style.display='contents'});
results.push({name:'contents',result:await page.evaluate(after,{workspace:'#workspace'})});
await page.locator('file-drop').evaluate(el=>{el.style.cssText='display:block;width:600px;height:300px;overflow:hidden'});
await page.locator('#workspace').evaluate(el=>{el.style.width='900px';el.style.height='600px'});
results.push({name:'block-clips-real-overflow',result:await page.evaluate(after,{workspace:'#workspace'})});
await page.locator('file-drop').evaluate(el=>{el.style.display='none'});
try{await page.evaluate(after,{workspace:'#workspace'});results.push({name:'hidden',unexpected:'accepted'});}
catch(e){results.push({name:'hidden',error:e.message});}
await browser.close();
const passed=Boolean(results[0].error)&&results[1].result.workspace.visibleWidth===1440&&results[1].result.workspace.visibleHeight===900&&results[2].result.workspace.visibleWidth===1440&&results[3].result.workspace.visibleWidth===600&&results[3].result.workspace.visibleHeight===300&&Boolean(results[4].error);
const report={observedAt:new Date().toISOString(),passed,results};
await writeFile('docs/reviews/v08/release-checks/meter-inline-14/verification.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));if(!passed)process.exitCode=1;
