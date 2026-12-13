const {AxeBuilder}=require('@axe-core/playwright'),fs=require('node:fs');
require('./harness.cjs')(async ({create,sample,get,shot})=>{
  const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
  const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
  const round=process.argv[2]||'a',result={};
  async function inspect(p,key,full=true){
   const name=round+'-'+key;
   const audit=await p.evaluate(auditInterface);
   const axe=full?(await new AxeBuilder({page:p}).analyze()).violations.map(x=>({id:x.id,nodes:x.nodes.map(y=>[y.target,y.failureSummary])})):[];
   const dimensions=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,innerHeight,document.documentElement.scrollHeight]);
   result[key]={audit,axe,dimensions};
   console.log(key,dimensions.join(' '),audit.findings?.length,axe.map(x=>x.id),JSON.stringify(audit.findings?.slice(0,1)).slice(0,180));
   await shot(p,name);
   fs.writeFileSync('output/'+round+'-audit.json',JSON.stringify(result,null,2));
  }
  for(const [w,h] of [[320,568],[1280,850],[390,844],[800,650],[1440,900]]){
    const p=await create(w,h);
    if(w===320||w===1280)await inspect(p,w+'-entry');
    await p.click('#sample');await p.waitForSelector('.item');
    await inspect(p,w+'-active');
    if(w===320||w===1280||w===390){
      await p.selectOption('#session','all');await p.fill('#query','jordan');
      await inspect(p,w+'-jordan',false);
      await p.click('[data-id=p009] .open');
      await p.fill('#notes','已領資料袋');
      await inspect(p,w+'-edit');
      await p.click('#save');await p.click('#handoff');
      await inspect(p,w+'-handoff');
      await p.click('#closeFiles');await p.click('#clear');
      for(const o of [2,{factor:2,includeRoot:false}]){
        const suffix=typeof o==='number'?'root':'fixed';
        await p.evaluate(enlargeText,o);
        await inspect(p,w+'-big-'+suffix,false);
        await p.evaluate(restoreText);
      }
    }
    await p.context().close();
  }
});
