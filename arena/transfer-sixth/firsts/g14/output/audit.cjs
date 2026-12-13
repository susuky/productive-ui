const run=require('./browser.cjs'),fs=require('fs'),{default:AxeBuilder}=require('@axe-core/playwright');
const tag=process.argv[2]||'before';
run(async fresh=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const results=[];
 for(const [w,h] of [[320,480],[390,640],[1440,900]]){
 const p=await fresh(w,h);
 const audit=async (stage,axe=true)=>{
   const ui=await p.evaluate(auditInterface);
   const issues=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(({id,nodes})=>[id,nodes.map(n=>[n.target,n.failureSummary])]):null;
   const size=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]);
   results.push({w,stage,ui,issues,size});console.log(w,stage,size,[...new Set(ui.findings.map(f=>f.rule))],issues?.map(x=>x[0]));
   fs.writeFileSync('output/'+tag+'-audit.json',JSON.stringify(results,null,2));
 };
 await audit('initial');
 await p.locator('[name=x]').fill('32');await p.keyboard.press('Enter');
 await audit('overlap');
 if(w<700){await p.locator('#openList').tap();await audit('list');await p.locator('#closeList').tap();await p.locator('#rename').tap();await audit('text');await p.locator('#done').tap()}
 for(const [k,opts] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
  await p.evaluate(enlargeText,opts);await audit(k,false);
  await p.screenshot({path:'output/'+tag+'-'+w+'-'+k+'.png'});
  await p.evaluate(restoreText);
 }
 await p.context().close();
 }
});
