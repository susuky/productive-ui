const run=require('./runner.cjs');
const {default:AxeBuilder}=require('@axe-core/playwright');
run(async({open,devices,assert,sample,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const runName=process.argv[2]||'audit';
 await Promise.all(devices.map(async device=>{
  let p=await open(device),[w]=device;
  const activate=selector=>w<600?p.tap(selector):p.click(selector);
  await activate('[data-id=R03].marker');await activate('#detail');await p.fill('#end','10824');
  await activate('button[type=submit]');
  const out={}, results=async state=>{
   const a=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24});
   out[state]=a;console.log(w,state,'audit',a.findings.length,JSON.stringify(a.findings.slice(0,2)).slice(0,800),'width',await p.evaluate(()=>document.body.scrollWidth));
  };
  for(let mode of ['main','dialog']){
   if(mode==='dialog'){await activate('#detail');await p.fill('#start','11000');await activate('button[type=submit]')}
   await results(mode);
   let axe=await new AxeBuilder({page:p}).analyze();
   out[mode].violations=axe.violations;
   console.log(w,mode,'axe',axe.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target.join(' ')).join(',')]));
   for(let arg of [2,{factor:2,includeRoot:false}]){
    const state=mode+(arg===2?'-200':'-200-no-root');
    const report=await p.evaluate(enlargeText,arg);
    await results(state);
    out[state].report=report;
    if(arg===2)await p.screenshot({path:'output/'+runName+'-'+state+'-'+w+'.png',fullPage:true});
    await p.evaluate(restoreText);
   }
  }
  fs.writeFileSync('output/'+runName+'-'+w+'.json',JSON.stringify(out,null,2))
 }));
})
