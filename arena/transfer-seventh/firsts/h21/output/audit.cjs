const {default:AxeBuilder}=require('@axe-core/playwright'),fs=require('fs');
require('./host.cjs')(async open=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const logs=[];
 for(const w of [320,390,1440]){
  const {page,shot,pick,tap,mobile,drag,context,info}=await open(w);
  try{
    await pick('input/fixtures/harbor.png');console.log('png',await info());await shot('image-start');
    if(!mobile){await tap('#proof-open');}else await tap('#proof-open');
    await page.waitForTimeout(50);
    const r=await page.locator('#canvas_minipaint').boundingBox();await drag(r.x+12,r.y+68,r.x+r.width-12,r.y+44,12);
    await page.waitForTimeout(120);await shot('paint');
    for(const step of ['edit','review']){
      if(step==='review'){await tap('#proof-open');await page.waitForSelector('dialog[open]');await page.waitForTimeout(80);await shot('image-compare')}
      const root=step==='review'?'#proof':'body';
      const audit=await page.evaluate(auditInterface,{root});
      const axe=await new AxeBuilder({page}).analyze();
      const violations=axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]);
      const record={w,step,audit,violations,text:[]};
      console.log(step,w,audit.viewport,audit.findings.length,violations.map(([id,n])=>[id,n.length]));
      if(step==='review')console.log(JSON.stringify(audit.findings),JSON.stringify(violations).slice(0,600));
      for(const [label,opts] of [['all',2],['text',{factor:2,includeRoot:false}]]){
       await page.evaluate(enlargeText,opts);await page.waitForTimeout(100);const enlarged=await page.evaluate(auditInterface,{root});
       record.text.push({label,enlarged});
       console.log(step,w,label,enlarged.findings.length);
       await shot('zoom-'+step+'-'+label);
       await page.evaluate(restoreText);
      }
      logs.push(record);
      fs.writeFileSync('output/audit.json',JSON.stringify(logs,null,2));
    }
  }catch(e){console.log(e.stack)}
  await context.close();
 }
})
