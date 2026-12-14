import {lab,write} from './lab.mjs';
import {AxeBuilder} from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
const run=process.argv[2], rows=[];
await lab(async fresh=>{
 for(const [w,h] of [[320,480],[390,640],[1440,900]]){
  const {page:p,context}=await fresh(w,h);
  async function inspect(view){
   const {violations}=await new AxeBuilder({page:p}).analyze();
   const axe=violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])}));
   console.log('axe',w,view,axe.map(a=>[a.id,a.nodes.length]));
   for(const zoom of [null,2,{factor:2,includeRoot:false}]){
    const size=zoom?await p.evaluate(enlargeText,zoom):null;
    const audit=await p.evaluate(auditInterface,{});
    const geometry=await p.evaluate(()=>[...document.querySelectorAll('body,main,.top,#sheet,#desk,#readout,#list,#after,dialog[open],.controls,.filters,.fields,#go')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className||e.tagName,e.clientWidth,e.scrollWidth]));
    rows.push({w,view,zoom,geometry,complete:size?.complete,body:size?.bodyFontSize,initial:!zoom?axe:undefined,audit});
    console.log(view,zoom??'1x',size?.complete??'',geometry,audit.findings.length,JSON.stringify(audit.findings.slice(0,3)));
    write('output/audit-'+run+'.json',JSON.stringify(rows,null,2));
    if(zoom===2 && w===320 && run==='checked')await p.screenshot({path:'output/'+run+'-zoom-'+view+'.png'});
    if(zoom) await p.evaluate(restoreText);
   }
  }
  await inspect('desk');
  const activate=async selector=>w<800?p.locator(selector).tap():p.locator(selector).click();
  if(w<800) await activate('#switch');
  await activate('button.next[data-id="C-018"]');
  await activate('#go');
  await activate('#edit-current');
  await inspect('edit');
  await activate('#editor [data-action="cancel"]');
  if(w<800){await activate('#switch');await inspect('sheet')}
  await context.close();
 }
});
