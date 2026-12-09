export async function audit({page,fs,path,ev,root,skillRoot,name,selector='body'}) {
  const {auditInterface}=await import('file://'+skillRoot+'/scripts/audit-interface.mjs');
  const rendered=await page.evaluate(auditInterface,{root:selector});
  await page.addScriptTag({path:path.join(root,'node_modules/axe-core/axe.min.js')});
  const independent=await page.evaluate(async selector=>await window.axe.run(document.querySelector(selector)),selector);
  const report={at:new Date().toISOString(),url:page.url(),viewport:page.viewportSize(),scope:selector,rendered,independent};
  fs.writeFileSync(path.join(ev,name+'.json'),JSON.stringify(report,null,2));
  return {file:name+'.json',renderedFindings:rendered.findings,independentEngine:independent.testEngine,independentViolations:independent.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))};
}
