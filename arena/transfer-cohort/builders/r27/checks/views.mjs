import {chromium} from 'playwright';
import {AxeBuilder} from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {fileURLToPath} from 'node:url';
const b=await chromium.launch(),dir=fileURLToPath(new URL('.',import.meta.url));
try{
const page=await (await b.newContext()).newPage();
page.on('pageerror',e=>console.error('JS',e));
await page.goto(new URL('../app/index.html',import.meta.url).href);
const snap=(name,fullPage=true)=>page.screenshot({path:dir+name+'.png',fullPage});
const check=async(name,axe=false)=>{
 const a=await page.evaluate(auditInterface);
 console.log(name,a.findings.length,JSON.stringify(a.findings.slice(0,6)),a.manual.length);
 if(axe) console.log('axe',JSON.stringify((await new AxeBuilder({page}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])));
};
for(const [width,height] of [[1440,900],[1280,760],[390,844],[320,568]]){
 await page.setViewportSize({width,height});
 await snap('d'+width);await check(width,width===1440||width===320);
 await page.click('[data-piece=P02]');
 await page.selectOption('#shelf','S1');await page.click('#placement button');
 await snap('err'+width);await check('err'+width,width===320);
 await page.reload();
}
for(const options of [2,{factor:2,includeRoot:false}]){
 await page.evaluate(enlargeText,options);await check('2x');await snap('large'+(options===2?'all':'fixed'));await page.evaluate(restoreText);
}
await page.click('[data-note=P03]');await snap('note',false);await check('note',true);
}finally{await b.close()}
