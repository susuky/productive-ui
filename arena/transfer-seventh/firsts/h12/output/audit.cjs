const run=require('./host.cjs'),actions=require('./actions.cjs'),fs=require('fs'),AxeBuilder=require('@axe-core/playwright').default;
(async ()=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
await run(async start=>Promise.all([320,390,1440].map(async width=>{
 const {p,nativeOpen,click,wait,shot,drag}=await actions(start,width);
 await nativeOpen('input/fixtures/harbor.png');
 await shot('opened-png');
 async function audit(root){
  const outcome={};
  const audit=await p.evaluate(auditInterface,{root});
  const axe=await new AxeBuilder({page:p}).include(root).analyze();
  outcome.audit=audit;outcome.axe=axe.violations;
  console.log(width,root,audit.findings,axe.violations.map(x=>x.id));
  for (const fixed of [false,true]){
    await p.evaluate(enlargeText,fixed?{factor:2,includeRoot:false}:2);
    await wait();await shot('large-'+root.slice(1)+(fixed?'-fixed':''));
    outcome[fixed?'fixed':'enlarged']=await p.evaluate(auditInterface,{root});
    await p.evaluate(restoreText);
  }
  fs.writeFileSync('output/'+width+'-audit-'+root.slice(1)+'.json',JSON.stringify(outcome,null,2));
 }
 await audit('#proof-tools');
 await click('#pin-before');await drag('#canvas_minipaint',.1,.32,.95,.66);
 await click('#compare');await wait();
 await audit('#review');
 await click('#new-pin');await audit('#replace-confirm');
})))
})()
