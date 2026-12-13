const fs=require('fs'), {AxeBuilder}=require('@axe-core/playwright');
const tag=process.argv[2]||'audit';
require('./serve.cjs')(async(make,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 await Promise.all([1440,390,320].map(async w=>{
  let p=await make(w);await p.goto(url);await p.waitForSelector('g.node');
  let results={};
  async function check(label,axe=true){
    await p.waitForTimeout(110);
    let a=await p.evaluate(auditInterface);
    let violations=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(({id,nodes})=>[id,nodes.map(n=>[n.target,n.failureSummary])]):[];
    const shot='output/'+tag+'-'+w+'-'+label+'.png';
    await p.screenshot({path:shot});
    results[label]={a,violations,shot};
    console.log(w,label,a.viewport,'findings',a.findings.length,[...new Set(a.findings.map(f=>f.rule))],violations.map(([id,n])=>[id,n.length]));
  }
  await check('main');
  await p.locator('#nodes').selectOption('records');await p.locator('#note').fill('Plan\nReview both source nodes');
  await check('active');
  for(const [name,opt] of [['large',2],['fixed',{factor:2,includeRoot:false}]]){await p.evaluate(enlargeText,opt);await check(name,false);await p.evaluate(restoreText)}
  await p.locator('#share').click();await check('share');await p.keyboard.press('Escape');
  await p.locator('#export').click();await check('export');await p.keyboard.press('Escape');
  await p.locator('#dot').click();await check('dot');
  fs.writeFileSync('output/'+tag+'-'+w+'.json',JSON.stringify(results,null,2));
 }));
});
