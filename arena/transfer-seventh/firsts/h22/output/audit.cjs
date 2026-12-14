const fs=require('fs');
const {AxeBuilder}=require('@axe-core/playwright');
const {run}=require('./browser.cjs');
const {auditInterface}=require('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs');
const tag=process.argv[2]||'audit';
run(async({page,sizes,assert})=>{
  for(let size of sizes){
    const p=await page(size),w=size[0];
    const act=async s=>{if(w<500)await p.locator(s).tap();else {for(let i=0;i<55;i++){if(await p.evaluate(s=>document.activeElement.matches(s),s))break;await p.keyboard.press('Tab')} assert(await p.evaluate(s=>document.activeElement.matches(s),s),s);await p.keyboard.press('Enter')}};
    const check=async(name,scale=false)=>{
      const result=await p.evaluate(auditInterface);
      const violations=scale?[]:(await new AxeBuilder({page:p}).analyze()).violations;
      const metrics=await p.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,over:[...document.querySelectorAll('body *')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.clientWidth,e.scrollWidth])}));
      fs.writeFileSync('output/'+tag+'-'+w+'-'+name+'.json',JSON.stringify({result,violations,metrics},null,2));
      console.log(w,name,result.findings.map(f=>f.rule),violations.map(v=>[v.id,v.nodes.length]),metrics);
      await p.screenshot({path:'output/'+tag+'-'+w+'-'+name+'.png',fullPage:!!scale})
    };
    await check('initial');
    await act('[data-id="PAY-903"]');
    await act('[data-id="INV-2403"]');
    await act('#max');
    await act('#allocate');
    await check('allocated');
    for(let option of [2,{factor:2,includeRoot:false}]){
      const info=await p.evaluate(enlargeText,option);
      console.log('enlargement',info.rootFontSize,info.bodyFontSize,info.complete,info.fontMismatchCount);
      await check(option===2?'double':'fixed',true);
      await p.evaluate(restoreText);
    }
    if(w<500)await act('[data-tab=allocations]');
    await act('.match');
    await check('editing');
    if(w<500){await act('#filesBtn');await check('files');await act('#filesBtn')}
    await act('#cancel');
    if(w<500)await act('[data-tab=invoices]');
    await act('#invoices .status');
    await check('filters');
    await p.context().close();
  }
});
