const fs=require('fs');
const AxeBuilder=require('@axe-core/playwright');
require('./serve.cjs')('site',async(b,url)=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
for(const [w,h] of [[1280,760],[320,568],[390,760]]){
 const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage();
 await p.goto(url);
 p.setDefaultTimeout(3200);
 const check=async(name,axe=false)=>{
 const audit=await p.evaluate(auditInterface),violations=axe?(await new AxeBuilder({page:p}).analyze()).violations:[];
 fs.writeFileSync('output/audit-'+name+w+'.json',JSON.stringify({audit,violations},null,1));
 const findings=audit.findings||[];
 console.log(name,w,JSON.stringify(violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>n.target)])),findings.length,JSON.stringify(findings.slice(0,3)).slice(0,560));
 };
 await check('blank',w===1280);
 await p.click('#sample');await p.click('#dismiss');
 await check('active',w!==390);
 if(w===320||w===1280){
 for(const opt of [2,{factor:2,includeRoot:false}]){
   await p.evaluate(enlargeText,opt);await p.waitForTimeout(100);
   const label=opt===2?'scaled':'fixed';
   console.log('overflow',w,label,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]));
   await p.screenshot({path:'output/'+label+w+'.png'});
   await check(label);await p.evaluate(restoreText);
 }
 }
 await p.click('.edit:visible');await check('editor',w===320);
 await c.close();
}
})
