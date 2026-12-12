import {run} from './browser.mjs';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../../../../confirmation-guidance/candidate/skills/productive-ui/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../../../../confirmation-guidance/candidate/skills/productive-ui/scripts/text-enlargement.mjs';
await run(async pageFor=>{
 await Promise.all([320,390,1440].map(async width=>{
  const p=await pageFor(width);
  const capture=async name=>{await p.waitForTimeout(175);await p.screenshot({path:'tests/'+name+width+'.png'})};
  await capture('initial');
  await p.locator('.target').nth(4).click();
  await p.locator('.result [data-state=skipped]').click();
  await capture('active');
  const violations=(await new AxeBuilder({page:p}).analyze()).violations;
  const results={width,axe:violations.map(v=>[v.id,v.nodes.map(n=>n.target)])};
  for(const scale of [1,2,{factor:2,includeRoot:false}]){
    if(scale!==1)await p.evaluate(enlargeText,scale);
    const {findings}=await p.evaluate(auditInterface);
    const key=typeof scale==='number'?scale:'fixed'
    results[key]=[findings.length,findings.slice(0,5)];
    if(scale!==1){
      await capture('text'+key);
      await p.evaluate(restoreText);
    }
  }
  console.log(JSON.stringify(results));
 }))
})
