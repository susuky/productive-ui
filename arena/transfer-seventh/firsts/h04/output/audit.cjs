const run=require('./browser.cjs'),fs=require('fs');
const AxeBuilder=require('@axe-core/playwright').default;
run(async create=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
const prefix=process.argv[2]||'audit';
for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  const p=await create(w,h);
  async function audit(state,axe=true) {
    const audit=await p.evaluate(auditInterface), violations=axe?(await new AxeBuilder({page:p}).analyze()).violations:[];
    const dims=await p.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight}));
    fs.writeFileSync('output/'+prefix+'-'+w+'-'+state+'.json',JSON.stringify({dims,audit,violations},null,2));
    console.log(w,state,dims, 'findings',audit.findings?.length, 'axe',violations.map(v=>[v.id,v.nodes.length]));
  }
  async function key(sel){
    const l=p.locator(sel);
    if(w<=390) await l.tap(); else await l.press('Enter');
  }
  await audit('home');
  await key('[data-id="PAY-903"]');await key('[data-id="INV-2403"]');
  await key('#max');
  await audit('selection');
  for(const opts of [2,{factor:2,includeRoot:false}]){
    await p.evaluate(enlargeText,opts);
    const id=opts===2?'root':'fixed';
    await audit(id,false);
    await p.screenshot({path:'output/'+prefix+'-'+w+'-'+id+'.png',fullPage:true});
    await p.evaluate(restoreText);
  }
  await key('#allocate');
  await audit('allocated');
  await key('#history');await audit('allocations');
  await key('#close');
  await key('#to');await audit('detail');
  await key('#close');
  if(w<=390){await key('#files');await audit('files');await key('#close')}
}
});
