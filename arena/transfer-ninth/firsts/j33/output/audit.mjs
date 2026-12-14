import {exercise} from './exercise.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {AxeBuilder} from '@axe-core/playwright';
import {writeFileSync} from 'node:fs';
const prefix=process.argv[2]||'pass1';
await exercise(async({p,id,click,shot,paste,fixture,width,height,mobile,assert})=>{
 await paste(fixture);
 await click(id('export-button'));
 const panel=id('export-dialog');
 const btn=name=>panel.getByRole('button',{name,exact:true});
 const inspect=async label=>{
   const report=await p.evaluate(auditInterface,{root:'#export-panel'});
   const axe=await new AxeBuilder({page:p}).include('#export-panel').analyze();
   writeFileSync('output/'+prefix+'-'+label+'-'+width+'.json',JSON.stringify({report,violations:axe.violations},null,2));
   console.log(width,label,JSON.stringify(report.findings).slice(0,540),axe.violations.map(v=>[v.id,v.nodes.map(n=>n.html.slice(0,65))]));
 };
 await click(btn('Preview text'));
 await shot(prefix+'-text');
 await inspect('text');
 await click(btn('SVG preview'));
 await panel.getByLabel('wrap',{exact:true}).selectOption('backticks');
 await shot(prefix+'-svg');
 await inspect('svg');
 for(const opt of [2,{factor:2,includeRoot:false}]){
  await p.evaluate(enlargeText,opt);
  const label=opt===2?'double':'fixed';
  await shot(prefix+'-'+label);
  const report=await p.evaluate(auditInterface,{root:'#export-panel'});
  writeFileSync('output/'+prefix+'-'+label+'-'+width+'.json',JSON.stringify(report,null,2));
  const fit=await panel.evaluate(e=>[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,e.parentNode.clientHeight,e.parentNode.scrollHeight]);
  console.log(width,label,fit,JSON.stringify(report.findings).slice(0,400));
  await click(btn('1:1'));
  await click(btn('fit'));
  await p.evaluate(restoreText);
 }
 await click(id('export-button'));
 await click(id('view-button'));
 console.log('view',await p.locator('button').allTextContents());
 const dark=p.getByRole('button',{name:/dark/i});
 if(await dark.count()){
   await click(dark); await click(id('export-button'));await click(btn('SVG preview'));
   await shot(prefix+'-dark');
   await inspect('dark');
 }
});
