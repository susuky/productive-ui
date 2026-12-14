const {fs,run}=require('./host.cjs');
const {AxeBuilder}=require('@axe-core/playwright');
const {auditInterface}=require('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs');
const mark=process.argv[2]||'audit';
run(async make=>{
 for(const w of [320,1440,390]){
  const {p,tap,shot,choose,context,drag,record}=await make(w);
  const results={};
  async function inspect(name,root,axe=true){
   const audit=await p.evaluate(auditInterface,{root});
   const violations=axe?(await new AxeBuilder({page:p}).include(root).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]):[];
   results[name]={audit,violations};
   console.log(w,name,audit.findings.length,violations.map(v=>v[0]),audit.findings.slice(0,3));
   await shot(mark+'-'+name);
   fs.writeFileSync('output/'+mark+w+'.json',JSON.stringify(results,null,2))
  }
  await choose(()=>tap('#proof-open'),'input/fixtures/harbor-draft.json');
  await inspect('loaded','.submenu');
  await tap('#proof-toggle');const {rect}=await record();await drag(rect.x+12,rect.y+125,rect.x+215,rect.y+125);
  await tap('#proof-toggle');
  await inspect('split','#proof');
  await tap('#proof-repin');await inspect('choice','#proof-confirm');await tap('#proof-cancel');
  for(const includeRoot of [true,false]){
   await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot:false});await p.waitForTimeout(130);
   await inspect('enlarged'+includeRoot,'#proof',false);
   await p.evaluate(restoreText);
  }
  await tap('#proof-edit');await p.waitForTimeout(180);
  await p.evaluate(enlargeText,2);await inspect('largeeditor','.submenu',false);await p.evaluate(restoreText);
  await context.close()
 }
}).catch(console.error)
