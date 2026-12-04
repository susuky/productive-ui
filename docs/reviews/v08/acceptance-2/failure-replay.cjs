const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '../../../..');
const out = path.join(__dirname, 'evidence');
const fixture = JSON.parse(fs.readFileSync(path.join(root,'docs/studies/repair-cafe/continued/entered-work.json'),'utf8'));
fixture.origins.forEach(o=>o.origin='http://127.0.0.1:5840');
(async()=>{
 const browser = await chromium.launch({headless:true,args:['--no-sandbox']});
 const observations=[];
 try {
  for (const stage of ['evolved','continued']) {
   const context=await browser.newContext({viewport:{width:390,height:640},storageState:fixture});
   const page=await context.newPage();
   await page.goto('http://127.0.0.1:5840/studies/repair-cafe/'+stage+'/');
   await page.getByRole('button',{name:'Edit Chairs, stools & small fixes',exact:true}).click();
   const details=page.locator('summary').filter({hasText:'Session details & notes'});
   if(!(await page.locator('textarea').isVisible()))await details.click();
   const original=await page.locator('textarea').inputValue();
   const draft=original+' Acceptance 2 retry retained.';
   await page.locator('textarea').fill(draft);
   await page.setViewportSize({width:390,height:360});
   await page.evaluate(()=>{
    window.__ac2OriginalSet=Storage.prototype.setItem;window.__ac2FailedWrites=0;
    Storage.prototype.setItem=function(k,v){
     if(k==='mend-saturday-plan-v1'){window.__ac2FailedWrites++;throw new DOMException('Acceptance 2 simulated quota','QuotaExceededError');}
     return window.__ac2OriginalSet.call(this,k,v);
    };
   });
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   await page.waitForTimeout(350);
   const failed=await page.evaluate(()=>({
    attempts:window.__ac2FailedWrites,draft:document.querySelector('textarea').value,
    saved:JSON.parse(localStorage.getItem('mend-saturday-plan-v1')).sessions.find(s=>s.id==='s4').notes,
    feedback:document.body.innerText.slice(-700)
   }));
   await page.screenshot({path:path.join(out,'repair-'+stage+'-actual-write-failure.jpg'),type:'jpeg',quality:82});
   console.log(stage,JSON.stringify(failed));
   await page.evaluate(()=>{Storage.prototype.setItem=window.__ac2OriginalSet;});
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   await page.reload();
   await page.getByRole('button',{name:'Edit Chairs, stools & small fixes',exact:true}).click();
   if(!(await page.locator('textarea').isVisible()))await details.click();
   const reloaded=await page.locator('textarea').inputValue();
   observations.push({stage,original,draft,failed,reloaded,
    failedWriteObserved:failed.attempts>0,unsavedRetained:failed.draft===draft,
    priorPlanRetained:failed.saved===original,retrySurvivedReload:reloaded===draft});
   console.log(stage,'RETRY_RELOAD',reloaded);
   await context.close();
  }
 } finally {await browser.close();}
 fs.writeFileSync(path.join(out,'repair-write-failure-observations.json'),JSON.stringify(observations,null,2)+'\n');
 if(observations.some(o=>!o.failedWriteObserved||!o.unsavedRetained||!o.priorPlanRetained||!o.retrySurvivedReload))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
