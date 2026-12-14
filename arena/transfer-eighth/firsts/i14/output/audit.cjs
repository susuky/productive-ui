const run=process.argv[2]||'first';
const AxeBuilder=require('@axe-core/playwright').default;
require('./rig.cjs')(async({screen,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const report=[];
 for(const width of [320,390,1440]){
 const p=await screen(width);
 const assess=async state=>{
 const modes=[];
 const audit=await p.evaluate(auditInterface);
 const axe=await new AxeBuilder({page:p}).analyze();
 for(let setting of [2,{factor:2,includeRoot:false}]){
   const enlarged=await p.evaluate(enlargeText,setting);
   const a=await p.evaluate(auditInterface);
   const overflow=await p.evaluate(()=>[...document.querySelectorAll((document.querySelector('dialog[open]')?'dialog[open]':'body')+' *')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.id||x.className,x.scrollWidth-x.clientWidth]).slice(0,12));
   if(width===320&&setting===2)await p.shot(run+'-large-'+state);
   modes.push({setting,overflow,audit:a,scale:[enlarged?.measured,enlarged?.factor]});
   await p.evaluate(restoreText);
 }
 console.log(width,state,JSON.stringify({normal:audit.findings.slice(0,3),axe:axe.violations.map(v=>[v.id,v.nodes[0]?.target]),enlarged:modes.map(m=>[m.audit.findings.slice(0,2),m.overflow])}));
 report.push({width,state,audit,modes,violations:axe.violations,incomplete:axe.incomplete.map(x=>x.id)});
 fs.writeFileSync('output/'+run+'-audit.json',JSON.stringify(report,null,1));
 };
 await assess('loans');
 await p.locator('#newLoan').click();await p.type('M-007');await p.key('Enter');
 await p.type('drill');await p.locator('[data-id="T-002"]').click();await p.locator('[data-id="T-003"]').click();await assess('tools');
 if(width<780){await p.locator('#review').click();await assess('review')}
 await p.context().close();
 }
}).catch(e=>{console.error(e);process.exitCode=1})
