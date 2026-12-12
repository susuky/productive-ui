import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch(),c=await b.newContext({offline:true}),p=await c.newPage();
p.on('pageerror',console.error)
p.setDefaultTimeout(2500)
await p.goto(new URL('../app/index.html',import.meta.url).href)
async function see(id,axe=true){
 await p.screenshot({path:'checks/'+id+'.png',fullPage:false})
 const findings=await p.evaluate(auditInterface);
 const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations:[];
 const size=await p.evaluate(()=>document.documentElement.scrollWidth);
 writeFileSync('checks/'+id+'.json',JSON.stringify({findings,violations},null,2));
 console.log(id,'width',size,findings.findings.length,findings.findings.slice(0,2),violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]));
}
for(const width of [1366,390,320]){
 await p.setViewportSize({width,height:width===1366?860:width===390?844:525});
 await p.evaluate(()=>scrollTo(0,0));
 await see('main'+width);
 const field=p.locator('article').nth(2).locator('input').first();
 await field.fill('5');
 await field.evaluate(e=>e.scrollIntoView({block:'center'}))
 await see('short'+width);
 await p.locator('#undo').click();
 await p.locator('#add').click();
 await see('add'+width);
 await p.keyboard.press('Escape');
 for(const root of [true,false]){
  await p.evaluate(enlargeText,root?2:{factor:2,includeRoot:false});
  await p.evaluate(()=>scrollTo(0,0));
  await see('big'+width+root,false);
  await p.evaluate(restoreText)
 }
}
await b.close();
