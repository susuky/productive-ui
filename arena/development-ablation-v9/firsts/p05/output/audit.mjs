import {run,sql} from './browser.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {AxeBuilder} from '@axe-core/playwright';
import fs from 'node:fs';
const key=process.argv[2]||'a1';
await run('site',async page=>{
 await Promise.all([[320,480],[390,640],[1440,900]].map(async ([w,h])=>{
 const p=await page(w,h);
 const audit=async(name,axe=true)=>{
   await p.waitForTimeout(125);
   const a=await p.evaluate(auditInterface);
   const v=axe?(await new AxeBuilder({page:p}).analyze()).violations:[];
   fs.writeFileSync('output/'+key+'-'+w+'-'+name+'.json',JSON.stringify({audit:a,violations:v},null,2));
   console.log(w,name,a.findings.map(x=>x.rule+':'+x.selector),v.map(x=>[x.id,x.nodes.map(n=>n.target.join())]));
 };
 await p.load();await audit('blank');
 await p.load('play/#fixtures/workshop.sqlite');await p.fill('#editor',sql);
 await p.hit('#execute');await p.hit('#save-query');await p.fill('#query-name','Woodcut · workshop 11');await p.fill('#query-note','Check both Alex Lin bookings before emailing the list.');await p.hit('#submit-query');
 await audit('results');await p.snap(key+'-'+w+'-results');
 await p.hit('#expand');await audit('focus');
 for(const [name,opts] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
  await p.evaluate(enlargeText,opts);
  await audit('read-'+name,false);await p.snap(key+'-'+w+'-read-'+name);
  await p.evaluate(restoreText);
 }
 await p.hit('#expand');
 for(const [name,opts] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
   await p.evaluate(enlargeText,opts);await audit('work-'+name,false);await p.snap(key+'-'+w+'-work-'+name);await p.evaluate(restoreText);
 }
 await p.hit('#edit-query');await audit('edit');await p.hit('#cancel');
 await p.hit('#workspace');await audit('workspace');await p.hit('#files .close');
 if(w<750){await p.hit('#browse');await audit('queries');await p.hit('#queries .close')}
 }))
})
