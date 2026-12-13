const {default:Axe}=require('@axe-core/playwright'),fs=require('fs');
require('./helper.cjs')(async open=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 for(const w of [1366,360]){
   const p=await open(w,w===360?640:800,w===360);
   for(const mode of ['ordinary','edit','scaled','fixed']){
    const key='output/'+(process.argv[2]||'initial')+w+mode;
    if(mode==='edit')await p.click('#detail .edit');
    const audit={};
    if(['ordinary','edit'].includes(mode)){
      audit.ui=await p.evaluate(auditInterface);
      audit.axe=await new Axe({page:p}).analyze();
      console.log(key,audit.ui.findings?.slice(0,4),audit.axe.violations.map(r=>[r.id,r.nodes.map(n=>n.target)]),audit.axe.incomplete.map(r=>r.id));
    }else{
      audit.start=await p.evaluate(enlargeText,{factor:2,includeRoot:mode==='scaled'});
      console.log(key,await p.evaluate(()=>[innerWidth,document.body.scrollWidth,...['html','body','#chart','#detail .action','#import'].map(s=>getComputedStyle(document.querySelector(s)).fontSize)]));
      await p.click('#detail .action');
      audit.after=await p.evaluate(observeEnlargedText,'exclude-toggle');
    }
    await p.screenshot({path:key+'.png',fullPage:true});
    fs.writeFileSync(key+'.json',JSON.stringify(audit));
    if(mode==='edit')await p.keyboard.press('Escape');
    if(mode==='scaled')await p.evaluate(restoreText);
   }
   await p.close();
 }
});
