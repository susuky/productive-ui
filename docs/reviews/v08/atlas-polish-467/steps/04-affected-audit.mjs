import {auditInterface} from '../../skill-refinement-453/candidate/scripts/audit-interface.mjs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);const AxeBuilder=require('/home/nvidia/ping/productive-ui/node_modules/@axe-core/playwright').default;
export default async function(g){
 const results=[];
 for(const [kind,route,width,height]of [['complete','plans',1440,900],['complete','plans',390,844],['complete','plans',320,568],['active','',320,568]]){
  const app=g.apps['after-'+kind],p=app.page,root=route?'#atlas463-plans':'#atlas463-today';
  await p.setViewportSize({width,height});await p.goto('http://127.0.0.1:'+app.port+'/#/'+route,{waitUntil:'networkidle'});await p.locator(root).waitFor({state:'visible'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);
  const audit=await p.evaluate(auditInterface,{root,minTextPx:12,targetPx:24}),axe=await new AxeBuilder({page:p}).include(root).withTags(['wcag2a','wcag2aa']).analyze();
  results.push({kind,route,width,height,audit,axe});await g.capture('checks/'+kind+'-'+(route||'today')+'-'+width,p);
 }
 await g.fs.writeFile(g.path.join(g.evidence,'affected-layout-audit.json'),JSON.stringify(results,null,2));
 return results.map(r=>({kind:r.kind,route:r.route,width:r.width,findings:r.audit.findings,axe:r.axe.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}))}));
}
