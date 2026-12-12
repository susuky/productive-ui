import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText, restoreText} from '../guide/scripts/text-enlargement.mjs';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch(),context=await browser.newContext({offline:true,hasTouch:true}),p=await context.newPage();
p.on("pageerror",e=>console.log('ERROR',e));
p.setDefaultTimeout(3000);
await p.goto(new URL('../app/index.html',import.meta.url).href);
const results=[];
async function audit(id,axe=true){
  const a=await p.evaluate(auditInterface);
  const v=axe?(await new AxeBuilder({page:p}).analyze()).violations:[];
  results.push({id,a,v});
  console.log(id,'audit results',a.findings.length,JSON.stringify(a.findings.slice(0,2)).slice(0,450),'axe',v.map(x=>[x.id,x.nodes[0].target]));
}
for(const [width,height] of [[1366,820],[390,740],[320,568]]){
  await p.setViewportSize({width,height});
  for(let state of ['initial','edit']){
    if(state==='edit')await p.locator('.edit').nth(2).tap();
    const id=state+width; await p.waitForTimeout(260);
    await p.screenshot({path:'checks/'+id+'.png',fullPage:state==='initial'});
    await audit(id);
    for(let opt of [2,{factor:2,includeRoot:false}]){
      await p.evaluate(enlargeText,opt);
      await audit(id+' zoom '+JSON.stringify(opt),false);
      await p.evaluate(restoreText);
    }
    if(state==='edit')await p.keyboard.press('Escape');
    await p.evaluate(()=>scrollTo(0,0));
  }
}
writeFileSync('checks/audit.json',JSON.stringify(results,null,2));
await browser.close();