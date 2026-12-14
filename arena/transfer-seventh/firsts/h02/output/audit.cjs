const AxeBuilder=require('@axe-core/playwright').default;
require('./helper.cjs')(async({pageFor,viewports,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs'),{enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const report={};
 for(const vp of viewports){
 const page=await pageFor(vp),id=process.argv[2]+'-'+vp[0],output=report[id]={};
 const test=async mode=>{
  const audit=await page.evaluate(auditInterface);
  const a=await new AxeBuilder({page}).analyze();
  const axe=a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])}));
  output[mode]={audit,axe};
  console.log(id,mode,audit.viewport,audit.findings.length,audit.findings.slice(0,3),axe.map(v=>[v.id,v.nodes.length,v.nodes[0]]));
 };
 await test('initial');
 await page.fill('#find','Bell');await page.locator('article[data-id=R03] .row-select').click();await page.evaluate(()=>scrollTo(0,0));
 await test('active');
 for(const root of [true,false]){
  const info=await page.evaluate(enlargeText,root?2:{factor:2,includeRoot:false});
  const a=await page.evaluate(auditInterface);
  output['200-'+root]={info,a};
  console.log(id,'200%',root,a.findings.length,a.findings.slice(0,3));
  await page.screenshot({path:'output/'+id+'-zoom'+root+'.png',fullPage:true});
  await page.evaluate(restoreText);
 }
 await page.locator('article[data-id=R03] .action-pencil').click();await page.fill('#note','new note draft');
 await test('editor');
 await page.close();fs.writeFileSync('output/'+process.argv[2]+'-audit.json',JSON.stringify(report,null,2));
 }
})