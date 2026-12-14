const fs=require('node:fs'),run=require('./host.cjs');
const {AxeBuilder}=require('@axe-core/playwright');
const root='output/'+(process.argv[2]||'audit');
fs.mkdirSync(root,{recursive:true});
run(async pageAt=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 await Promise.all([1440,320,390].map(async w=>{
  const p=await pageAt(w);
  const click=s=>w===1440?p.locator(s).click():p.locator(s).tap();
  const shot=t=>p.screenshot({path:root+'/'+w+'-'+t+'.png'});
  const result={};
  await click('#main_menu_0_0');await click('#main_menu_1_2');
  const [c]=await Promise.all([p.waitForEvent('filechooser'),click('#main_menu_2_0')]);
  await c.setFiles('input/fixtures/harbor-draft.json');await p.waitForFunction(()=>AppConfig.layer.id===3);
  await p.waitForTimeout(300);await click('#proof-start');
  if(w!==1440)await click('#mobile_menu_button');
  await p.waitForTimeout(350);await shot('layers');await click('#layers .visibility[data-id="3"]');
  if(w!==1440)await click('#mobile_menu_button');
  await p.waitForTimeout(250);await click('#proof-start');await p.waitForTimeout(250);
  for (const variant of ['base','both','fixed']){
   if(variant!=='base')await p.evaluate(enlargeText,variant==='both'?2:{factor:2,includeRoot:false});
   await p.waitForTimeout(200);
   result[variant]=await p.evaluate(auditInterface,{root:'#proof',minTextPx:12,targetPx:24});
   result[variant].overflow=await p.locator('#proof').evaluate(n=>[n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]);
   console.log(w,variant,result[variant].overflow,result[variant].findings.map(f=>f.rule+' '+f.selector));
   await shot(variant);
   if(variant!=='base') await p.evaluate(restoreText);
  }
  const axe=await new AxeBuilder({page:p}).include('#proof').analyze();
  result.violations=axe.violations;result.incomplete=axe.incomplete.map(v=>v.id);
  console.log(w,'axe',result.violations.map(v=>v.id));
  await click('#proof-edit');await p.waitForTimeout(250);
  result.editor=await p.evaluate(auditInterface,{root:'.proof-controls',minTextPx:12,targetPx:24});
  const axeEditor=await new AxeBuilder({page:p}).include('.proof-controls').analyze();
  result.editorViolations=axeEditor.violations;
  console.log(w,'editor',result.editor.findings,result.editorViolations.map(v=>v.id));
  fs.writeFileSync(root+'/'+w+'.json',JSON.stringify(result,null,2));await p.close();
 }));
});
