const {host,shot,fs}=require('./host.cjs');
const AxeBuilder=require('@axe-core/playwright').default;
const name=process.argv[2]||'audit',summaries=[];
host(async open=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
for(const [w,h] of [[320,480],[390,640],[1440,900]]){
 const p=await open(w,h),k=s=>p.keyboard.press(s),go=async sel=>w<500?p.locator(sel).tap():p.locator(sel).press('Enter');
 async function inspect(state){
 const normal=await p.evaluate(auditInterface);
 const axe=(await new AxeBuilder({page:p}).analyze()).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}));
 const summary={w,state,normal,axe,larger:[]};
 for(const mode of [2,{factor:2,includeRoot:false}]){
  const r=await p.evaluate(enlargeText,mode),actual=await p.evaluate(auditInterface);
  const overflows=await p.evaluate(()=>[...document.querySelectorAll('dialog[open],input,select,button,#sheet,#results,.item,.tag,.title,.bar,.choice')].filter(i=>i.clientWidth>0&&i.scrollWidth>i.clientWidth+2&&getComputedStyle(i).visibility==='visible').map(i=>[i.id||i.className,i.clientWidth,i.scrollWidth]));
  summary.larger.push({complete:r.complete,mode,findings:actual.findings,overflows});
  if(mode===2&&w===320&&state!=='files')await shot(p,name+'-large-'+state);
  await p.evaluate(restoreText);
 }
 const types=a=>[...new Set(a.map(f=>f.rule))].join(',');
 console.log(w,state,'normal',types(normal.findings),'axe',axe.map(v=>v.id),'large',summary.larger.map(r=>[r.complete,types(r.findings),r.overflows.slice(0,3)]));
 summaries.push(summary);
 fs.writeFileSync('output/'+name+'.json',JSON.stringify(summaries,null,2));
 }
 await inspect('loans');
 await go('#newLoan');
 await inspect('members');
 await go('.choice:has-text("M-007")');
 await go('.choice:has-text("T-002")');
 await go('.choice:has-text("T-003")');
 await inspect('tools');
 await go('#review');
 await inspect('basket');
 await go('#submitLoan');await go('[data-return="T-003"]');
 await inspect('partial');
 await go('#filesButton');
 await inspect('files');
 await p.context().close();
}
});
