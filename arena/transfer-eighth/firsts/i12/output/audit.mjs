import {run,dims,shot} from './harness.mjs'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {writeFile} from "node:fs/promises"
const phase=process.argv[2]||'initial';
await run(async open=>{
 await Promise.all(dims.map(async size=>{
  const p=await open(size,'#fixtures/workshop.sqlite');
  const inspect=async name=>{
   const r=await p.evaluate(auditInterface);
   const v=(await new AxeBuilder({page:p}).analyze()).violations
   const info={viewport:r.viewport,findings:r.findings,axe:v.map(i=>[i.id,i.nodes.map(n=>n.target)])};
   await writeFile('output/'+phase+'-audit-'+size[0]+'-'+name+'.json',JSON.stringify(info,null,2))
   console.log('audit',size[0],name,JSON.stringify(info).slice(0,1200));
  }
  await inspect('initial');
  await p.locator('#save-query').click();
  await inspect("form");
  await p.locator('#query-name').fill('Confirmed bookings for workshop 11');
  await p.locator('#query-note').fill('兩位同名學員 Alex Lin\nCompare email and booking ID.');
  await p.locator('#commit').click();
  await inspect('active');
  await p.locator('#workspace').click();
  await inspect('workspace');
  await p.keyboard.press("Escape");
  for(const opt of [2,{factor:2,includeRoot:false}]){
   await p.evaluate(enlargeText,opt);
   console.log('enlarged',size[0],opt,await p.evaluate(()=>({width:document.documentElement.scrollWidth,innerWidth,buttons:['#save-query','#execute','#workspace','#rename'].map(s=>{const {left,right}=document.querySelector(s).getBoundingClientRect();return [s,left,right]})})));
   if(size[0]===320 && typeof opt==='object')await shot(p,phase+'-enlarged');
   await p.evaluate(restoreText)
  }
  await p.locator('#more').click();await inspect("actions");
  if(size[0]<600){await p.keyboard.press("Escape");await p.locator('#switcher').tap();await inspect('switcher')}
 }))
});
