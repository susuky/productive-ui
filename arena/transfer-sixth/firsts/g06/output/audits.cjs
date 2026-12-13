const AxeBuilder=require('@axe-core/playwright').default;
require('./harness.cjs')(async({open,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 for (let [w,h] of [[320,480],[390,640],[1440,900]]) {
  const page=await open(w,h);
  await page.waitForSelector('.node');
  const audit=async name=>{
    const report=await page.evaluate(auditInterface);
    const axe=await new AxeBuilder({page}).analyze();
    const violations=axe.violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]);
    fs.writeFileSync('output/'+name+w+'.json',JSON.stringify({report,violations},null,2));
    console.log(name,w,'audit',report.findings.length,report.findings.slice(0,3),'axe',violations.map(([id,nodes])=>[id,nodes.length,nodes[0][0]]));
  };
  const shot=name=>page.screenshot({path:'output/'+name+w+'.png'});
  await shot('after');
  await audit('original');
  await page.click('[data-node-id="check_west"]');
  await page.fill('#note','Check order\nWest');
  await page.waitForTimeout(250);
  await audit('active');
  await page.click('#share');
  await shot('share');
  await audit('sharing');
  await page.keyboard.press('Escape');
  await page.click('#menu');
  await audit('files');
  await page.keyboard.press('Escape');
  if(w!==390) for (const arg of [2,{factor:2,includeRoot:false}]) {
   await page.evaluate(enlargeText,arg);
   const type=arg===2?'large':'fixed';
   await shot(type);
   const r=await page.evaluate(auditInterface);
   fs.writeFileSync('output/'+type+w+'.json',JSON.stringify(r,null,2));
   await page.evaluate(restoreText);
  }
  await page.click('button[data-view="dot"]');
  await page.click('#settings');
  await page.waitForTimeout(150);
  await shot('settings');
  await page.context().close();
 }
})
