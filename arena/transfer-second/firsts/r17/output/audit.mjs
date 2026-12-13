import {run} from './runner.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {AxeBuilder} from '@axe-core/playwright';
import fs from 'node:fs';
await run(async start=>{
 const p=await start();
 const audit=async name=>{
  const result=await p.evaluate(auditInterface);
  const violations=(await new AxeBuilder({page:p}).analyze()).violations;
  fs.writeFileSync('output/'+name+'.json',JSON.stringify({result,violations},null,2));
  console.log(name,JSON.stringify(result).slice(0,500),violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary]));
 };
 const shot=name=>p.screenshot({path:'output/'+name+'.jpg',quality:77});
 for(const [width,height] of [[1280,800],[390,760],[320,568]]){
  await p.setViewportSize({width,height});await shot('initial'+width);
  console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]));
  if(width!==390)await audit('audit'+width);
 }
 await p.locator('[data-edit="E50-S007"]').click();await shot('editor');await audit('edit');
 await p.locator('#clock').fill('00:34.99');await shot('draft');
 await p.locator('#done').click();
 await p.locator('[data-swap="E50-S007"]').click();await shot('moving');await audit('moving');
 await p.locator('#cancelMove').click();
 await p.locator('#files').click();await audit('files');await shot('files');await p.keyboard.press('Escape');
 for(const factor of [2,{factor:2,includeRoot:false}]){
    const zoom=await p.evaluate(enlargeText,factor);
    const name=typeof factor==='number'?'zoom':'fixed';
    fs.writeFileSync('output/'+name+'.json',JSON.stringify(zoom,null,2));
    await shot(name);
    console.log(name,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]),JSON.stringify(zoom).slice(0,350));
    await p.evaluate(restoreText);
 }
});
