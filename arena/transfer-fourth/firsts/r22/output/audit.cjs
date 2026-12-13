const fs=require('fs');
const {AxeBuilder}=require('@axe-core/playwright');
const prefix='output/'+(process.argv[2]||'first')+'-';
require('./harness.cjs')(async setup=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText,observeEnlargedText}=await import('../guide/scripts/text-enlargement.mjs');
 const save=(key,record)=>fs.writeFileSync(prefix+key+'.json',JSON.stringify(record));
 async function check(p,name){
  const ui=await p.evaluate(auditInterface,{root:'#app',minTextPx:12,targetPx:24});
  const axe=await new AxeBuilder({page:p}).analyze();
  console.log(name,ui.findings.length,ui.findings.slice(0,3),axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]),'incomplete',axe.incomplete.map(x=>x.id));
  save(name,{ui,axe});
 }
 async function shot(p,name){
  await p.screenshot({path:prefix+name+'.png',fullPage:true});
 }
 for(const [w,h] of [[1366,768],[320,568]]){
  const p=await setup(w,h);
  await check(p,w+'main');
  await p.locator('#toggleSelection').click();
  await shot(p,w+'exclude');
  await check(p,w+'exclude');
  for(const mode of ['root','fixed']){
   const options={factor:2,includeRoot:mode==='root'};
   const zoom=await p.evaluate(enlargeText,options);
   const stats=()=>p.evaluate(()=>[document.body.scrollWidth,document.documentElement.scrollWidth,...['html','body','h1','#editSelection'].map(s=>getComputedStyle(document.querySelector(s)).fontSize)]);
   console.log(w,mode,await stats());
   if(mode==='root')await shot(p,w+'2x');
   await p.locator('#editSelection').click();
   const unmeasured=await p.evaluate(observeEnlargedText,'edit');
   const edit=await p.evaluate(enlargeText,options);
   console.log('editor',await p.evaluate(()=>[document.getElementById('dialog').scrollWidth,document.getElementById('dialog').clientWidth]));
   save(w+mode,{zoom,unmeasured,edit});
   await p.keyboard.press('Escape');
   await p.evaluate(restoreText);
  }
  await p.locator('#editSelection').click();
  await check(p,w+'edit');
  await p.keyboard.press('Escape');
  if(w<935)await p.locator('#menuBtn').click();
  await p.locator('[data-action=import]:visible').first().click();
  await check(p,w+'import');
  await shot(p,w+'import');
  await p.context().close();
 }
})
