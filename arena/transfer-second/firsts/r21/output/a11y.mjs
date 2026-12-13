import {journey} from './launch.mjs';
import {AxeBuilder} from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import fs from 'node:fs';
await journey(async open=>{
 for(const [w,h] of [[320,568],[390,844],[1280,800]]){
 const p=await open(w,h);
 const audit=async(label)=>{
 const paint=await p.evaluate(auditInterface);
 const axe=await new AxeBuilder({page:p}).analyze();
 fs.writeFileSync('output/audit-'+w+'-'+label+'.json',JSON.stringify({paint,violations:axe.violations},null,2));
 console.log(w,label,Object.keys(paint).map(k=>[k,Array.isArray(paint[k])?paint[k].length:typeof paint[k]]),axe.violations.map(v=>[v.id,v.nodes.length,JSON.stringify(v.nodes[0].target),v.nodes[0].failureSummary]));
 };
 await audit('start');
 await p.locator('#list button').nth(1).click();await p.locator('[name=x]').fill('99');await p.locator('[name=x]').press('Enter');await p.locator('summary').click();await audit('menu');await p.keyboard.press('Escape');
 for(const enlarge of [2,{factor:2,includeRoot:false}]){
  const label=enlarge===2?'root':'fixed';
  await p.evaluate(enlargeText,enlarge);
  await p.screenshot({path:'output/'+w+'-large-'+label+'.png',fullPage:true});
  console.log('enlarged',w,label,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,document.querySelector('#paper').clientWidth]));
  await p.evaluate(restoreText);
 }
 }
});
