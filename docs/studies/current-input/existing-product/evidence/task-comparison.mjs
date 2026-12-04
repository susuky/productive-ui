import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { auditInterface } from '../input/productive-ui/scripts/audit-interface.mjs';
const root='docs/studies/current-input/existing-product';
const result={at:new Date().toISOString(),method:'Semantic visible-control actions. Selecting one native option counts as one choice; physical pointer clicks and elapsed time were not measured.',tasks:[],audits:{}};
const b=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:1440,height:900},{width:390,height:664}])for(const kind of ['baseline','app']){
  const c=await b.newContext({viewport});const p=await c.newPage();
  await p.goto('http://127.0.0.1:5840/studies/current-input/existing-product/'+kind+'/');
  const actions=[];
  if(kind==='baseline'){
   await p.locator('[data-id="REL-107"]').click();actions.push('Open Billing worker retry');
   await p.locator('#owner').selectOption('Mina');actions.push('Choose Mina');
   await p.getByRole('button',{name:'Save changes',exact:true}).click();actions.push('Save changes');
   if(viewport.width<900){await p.locator('#back').click();actions.push('Back to queue');}
  }else{await p.locator('[data-owner-id="REL-107"]').selectOption('Mina');actions.push('Choose Mina in the row');}
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('release-queue')).find(x=>x.id==='REL-107').owner),'Mina');
  assert(await p.locator('.queue-pane').isVisible());
  result.tasks.push({kind,viewport,task:'Assign REL-107 to Mina and continue in the queue',actions,count:actions.length,savedOwner:'Mina',queueVisible:true});
  if(kind==='app'){
   const label=viewport.width>900?'desktop':'mobile';
   result.audits[label+'_default']=await p.evaluate(auditInterface,{minTextPx:12});
   await p.locator('[data-id="REL-107"]').click();
   await p.locator('.detail-content').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{}))));
   result.audits[label+'_active']=await p.evaluate(auditInterface,{minTextPx:12});
  }
  await c.close();
 }
}finally{
 await b.close();await writeFile(root+'/evidence/task-comparison.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify({tasks:result.tasks,audits:Object.fromEntries(Object.entries(result.audits).map(([k,v])=>[k,{findings:v.findings.length,manual:v.manual.length}]))}));
}
