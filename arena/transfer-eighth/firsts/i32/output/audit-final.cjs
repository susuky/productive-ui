const fs=require('node:fs');
const {AxeBuilder}=require('@axe-core/playwright');
const dir='output/'+process.argv[2];
fs.mkdirSync(dir,{recursive:true});
require('./browser.cjs')(async fresh=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const summary=[];
 for(const [w,h] of [[320,480],[390,640],[1440,900]]){
  const p=await fresh(w,h);
  const cmd=q=>w<500?p.tap(q):p.click(q);
  const audit=async(step,enlarge=false)=>{
    const view=await p.evaluate(auditInterface);
    const axe=(await new AxeBuilder({page:p}).analyze()).violations.map(({id,nodes})=>[id,nodes.map(n=>[n.target,n.failureSummary])]);
    const big=[];
    if(enlarge)for(const opts of [2,{factor:2,includeRoot:false}]){
      await p.evaluate(enlargeText,opts);
      const audit=await p.evaluate(auditInterface);
      const measurements=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.querySelector('dialog[open]')?.scrollWidth,document.querySelector('#summary')?.scrollWidth]);
      big.push([opts,measurements,audit.findings]);
      if(w===320 && opts===2)await p.screenshot({path:dir+'/'+step+'-large.png'});
      await p.evaluate(restoreText);
    }
    console.log(w,step,view.findings.length,view.findings.slice(0,2),axe.map(a=>a[0]),big.map(([o,m,v])=>[m,v.length,v.slice(0,1)]));
    summary.push({w,step,view,axe,big});
    fs.writeFileSync(dir+'/audit.json',JSON.stringify(summary,null,2));
  };
  await audit('desk',true);
  await cmd('#newLoan');await audit('member');
  await cmd('[data-id=M-001]');await cmd('[data-id=T-002]');await audit('tools',true);
  if(w<500)await cmd('#review');
  await audit('review',true);
  await cmd('#submitLoan');await audit('saved');await cmd('#filesButton');await audit('files');
  await p.context().close();
 }
})
