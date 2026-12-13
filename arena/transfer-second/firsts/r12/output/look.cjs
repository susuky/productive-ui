const run=require('./browser.cjs'),fs=require('fs'),{AxeBuilder}=require('@axe-core/playwright');
run(async(open)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 for (const [width,height] of [[1366,800],[390,844],[320,568]]){
 const p=await open(width,height);
 const file='output/'+(process.argv[2]||'ui')+width;
 await p.screenshot({path:file+'.png'});
 await p.locator('#list button').nth(1).click();
 await p.screenshot({path:file+'active.png'});
 const report={};const axe=async()=>{const {violations}=await new AxeBuilder({page:p}).analyze();return violations.map(v=>[v.id,v.nodes.map(n=>n.target)])};
 report.axe=await axe();
 report.norm=await p.evaluate(auditInterface);
 for (const [type,mode] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
 await p.evaluate(enlargeText,mode);
 report[type]=await p.evaluate(auditInterface);
 await p.screenshot({path:file+type+'.png',fullPage:true});
 await p.evaluate(restoreText);
 }
 await p.click('summary');report.menu=await axe();await p.screenshot({path:file+'menu.png'});
 fs.writeFileSync(file+'.json',JSON.stringify(report,null,2));
 console.log(width,report.axe,report.menu,...['norm','root','fixed'].map(k=>report[k].findings.reduce((obj,a)=>({...obj,[a.rule]:(obj[a.rule]||0)+1}),{})));
 await p.context().close();
 }
})
