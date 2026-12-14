const {run}=require('./desk.cjs'), {AxeBuilder}=require('@axe-core/playwright'), fs=require('node:fs');
const name=process.argv[2]||'current';
const log=(label,data)=>fs.writeFileSync('output/'+name+'-'+label+'.json',JSON.stringify(data,null,1));
run(async({p,tap,touch,shot,width})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 async function inspect(state){
  const tag=state+'-'+width;
  const audit=await p.evaluate(auditInterface),axe=await new AxeBuilder({page:p}).analyze();
  log(tag,{audit,violations:axe.violations});
  console.log(tag, audit.findings.slice(0,4),axe.violations.map(x=>[x.id,x.nodes.length,x.nodes[0].target]));
  for(const method of [2,{factor:2,includeRoot:false}]){
   const suffix=method===2?'root':'fixed',auditName=tag+'-'+suffix;
   await p.evaluate(enlargeText,method);
   const full=await p.evaluate(auditInterface),sizes=await p.evaluate(()=>[...document.querySelectorAll('body,button,main,.bar,#caller,#callContent,#liveCue,#sheet,.cueRow,#rows,.preview,.currentMeta,.liveTop .place,.previewIdentity,dialog,.fields')].filter(x=>x.clientWidth&&(x.scrollWidth>x.clientWidth+1)).slice(0,8).map(x=>[x.id||x.className||x.tagName,x.scrollWidth,x.clientWidth]));
   log(auditName,{audit:full,sizes});console.log(auditName,full.findings.map(f=>f.rule).slice(0,5),sizes);
   if(method===2)await shot(name+'-'+state+'-zoom');
   await p.evaluate(restoreText);
  }
 }
 if(touch)await tap('#switch');else await p.keyboard.press('/');
 await p.fill('#query','12.5');
 await tap('[data-choose="C-019"]');
 await shot(name+'-call');
 await inspect('call');
 await tap('#liveCue .edit');await shot(name+'-edit');await inspect('edit');
 await tap('#editor [data-close].icon');
 if(touch)await tap('#switch');else await p.keyboard.press('/');
 await shot(name+'-sheet');await inspect('sheet');
});
