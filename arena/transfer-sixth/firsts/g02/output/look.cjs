const fn=require('node:fs');
const {default:AxeBuilder}=require('@axe-core/playwright');
const run=process.argv[2]||'v1';
require('./harness.cjs')(async open=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 for(const [w,h] of [[320,480],[390,640],[1440,900]]) {
  const p=await open(w,h), save=async name=>p.screenshot({path:'output/'+run+'-'+w+name+'.png'});
  async function check(name){
    await save(name);
    const result=await p.evaluate(auditInterface);
    const axe=await new AxeBuilder({page:p}).analyze();
    fn.writeFileSync('output/'+run+'-'+w+name+'.json',JSON.stringify({result,violations:axe.violations},null,2));
    console.log(w,name,await p.evaluate(()=>{const doc=document.documentElement,b=document.querySelector('#paper').getBoundingClientRect();return [innerWidth,innerHeight,doc.scrollWidth,doc.scrollHeight,b.x,b.y,b.width,b.height]}),result.findings?.length,axe.violations.map(v=>v.id));
  }
  await check('initial');
  await p.locator('#list button').nth(1)[w<480?'tap':'click']();
  await p.fill('[name=x]','89');
  await p.press('[name=x]','Enter');
  await check('overlap');
  if(w!==390){
   for(const [name,opt] of [['root',2],['fixed',{factor:2,includeRoot:false}]]) {
    await p.evaluate(enlargeText,opt);
    await save(name);
    console.log(w,name,await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]));
    await p.evaluate(restoreText);
   }
  }
  await p.close();
 }
});
