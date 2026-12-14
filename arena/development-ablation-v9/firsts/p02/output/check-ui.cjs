const fs=require('node:fs'),{run}=require('./run.cjs');
const AxeBuilder=require('@axe-core/playwright').default;
const label=process.argv[2];
run(async({page,loc,phone,width,height,shot,tap,assert})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 async function audit(state){
  const readout=await page.evaluate(auditInterface);
  const axe=(await new AxeBuilder({page}).analyze()).violations;
  const scale=[];
  for(const options of [2,{factor:2,includeRoot:false}]){
   const probe=await page.evaluate(enlargeText,options);
   const overflow=await page.evaluate(()=>[document.documentElement.scrollWidth, document.querySelector('dialog[open]')?.scrollWidth, document.querySelector('dialog[open]')?.clientWidth]);
   scale.push([options,probe.complete,overflow]);
   await shot(label+'-'+state+'-'+(options===2?'root':'fixed'));
   await page.evaluate(restoreText);
  }
  console.log(state,JSON.stringify({scale,axe:axe.map(v=>[v.id,v.nodes.length]),findings:readout.findings?.length}));
  fs.writeFileSync('output/'+label+'-audit-'+state+'-'+width+'.json',JSON.stringify({scale,readout,axe},null,2));
 }
 await audit('list');
 await tap(loc('[data-loan=L-008] .return').first());
 await loc('[data-loan=L-008] .back').waitFor();
 await audit('returned');
 await tap('#newLoan');
 await tap(loc('.option').filter({hasText:'M-007'}));
 await tap(loc('.option').nth(1));
 await audit('picker');
 await tap('#review');
 await audit('review');
});
