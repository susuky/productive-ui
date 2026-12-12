import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import fs from 'node:fs';
const b=await chromium.launch({headless:true});
const c=await b.newContext({offline:true,hasTouch:true});
const p=await c.newPage();
p.setDefaultTimeout(2600)
p.on('pageerror',e=>console.log('ERROR',e.message))
const tag=process.argv[2]||'first'
await p.goto(new URL('../app/index.html',import.meta.url).href);
console.log(await p.locator('#totals').innerText())
async function audit(id){
 let result=await p.evaluate(auditInterface),a=await new AxeBuilder({page:p}).analyze();
 fs.writeFileSync('checks/'+tag+id+'.json',JSON.stringify({result,a}))
 console.log(id,JSON.stringify({findings:result.findings.slice(0,3),count:result.findings.length,manual:result.manual.length,axe:a.violations.map(v=>[v.id,v.nodes[0].target]),incomplete:a.incomplete.map(i=>i.id)}))
}
for(const [width,height] of [[1366,830],[320,568],[390,740],[1024,768]]) {
 await p.setViewportSize({width,height});
 await p.screenshot({path:'checks/'+tag+width+'.png',fullPage:true});
 if(width!==1024)await audit(width+'')
 await p.locator('#edit2').tap();
 await p.screenshot({path:'checks/'+tag+width+'edit.png'});
 if(width!==1024)await audit(width+'edit')
 await p.keyboard.press('Escape');
 await p.evaluate(()=>window.scrollTo(0,0))
 if(width===320||width===1366){
 for(const value of [2,{factor:2,includeRoot:false}]){
 const suffix=width+(value===2?'root':'fixed');
 await p.evaluate(enlargeText,value)
 await p.screenshot({path:'checks/'+tag+suffix+'.png',fullPage:true});
 console.log(suffix, (await p.evaluate(auditInterface)).findings.slice(0,2));
 await p.evaluate(restoreText)
 }
 }
}
await b.close()
