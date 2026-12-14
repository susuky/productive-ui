const fs=require('fs'),drive=require('./use.cjs'),{default:AxeBuilder}=require('@axe-core/playwright');
const prefix=process.argv[2]||'audit';
require('./harness.cjs')(async visit=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
for(const w of [320,390,1440]){
 const p=await visit(w);const u=await drive(p,w);
 try{
 await u.open('input/fixtures/harbor.png');
 await p.act('#pin-before');
 await u.swipe('#canvas_minipaint',.08,.78,.91,.78);
 await u.sleep(200);
 const audit=async state=>{
 let report=await p.evaluate(auditInterface);
 let axe=(await new AxeBuilder({page:p}).analyze()).violations;
 console.log(w,state,'audit findings',report.findings.length,'axe',axe.map(x=>x.id+":"+x.nodes.length));
 fs.writeFileSync('output/'+prefix+'-'+state+'-'+w+'.json',JSON.stringify({report,axe},null,2))
 };
 await audit('editor');
 await p.act('#review-proof');await u.sleep(60);await p.shot(prefix+'-comparison');
 await audit('compare');
 for(const [mode,opt] of [['root',2],['text',{factor:2,includeRoot:false}]]){
  await p.evaluate(enlargeText,opt);
  await p.shot(prefix+'-'+mode);
  const data=await p.evaluate(auditInterface);
  console.log(w,mode,'audit',data.findings.length,'dimensions',await p.locator('#proof').evaluate(n=>[n.scrollWidth,n.scrollHeight,n.clientWidth,n.clientHeight]));
  fs.writeFileSync('output/'+prefix+'-'+mode+'-'+w+'.json',JSON.stringify(data,null,2));
  await p.evaluate(restoreText)
 }
 }catch(e){console.log(w,e.stack);process.exitCode=1}finally{await p.context().close()}
}
})
