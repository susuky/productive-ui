import {api,sizes,serve,paste,shot,ready} from './run.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const prefix=process.argv[2]||'audit';
const results={};
await serve(async open=>{
 const pages=await Promise.all(sizes.map(open));await Promise.all(pages.map(ready));
 await Promise.all(pages.map(async (p,i)=>{
  const w=sizes[i].width;
  const go=loc=>i?loc.tap():loc.click();
  try{
   await paste(p,api);
   if(i===2) {
    await go(p.getByTestId('view-button'));await go(p.getByText('[go dark]'));
   }
   await go(p.getByTestId('export-button'));
   const panel=p.locator('#export-panel');
   const wrapper=await panel.evaluate(el=>el.parentElement.parentElement.className);
   const root='.'+wrapper;
   async function audit(label,axe=true){
     const r=await p.evaluate(auditInterface,{root});
     const a=axe?await new AxeBuilder({page:p}).include(root).analyze():null;
     results[w+'-'+label]={r,violations:a?.violations};
     console.log(w,label, r.findings.map(f=>f.rule+' '+(f.text||f.name||'')+' '+(f.ratio||'')), a?.violations.map(v=>[v.id,v.nodes.length]));
   }
   await audit('normal');
   if(i===2)await shot(p,prefix+'-dark');
   await go(p.getByRole('button',{name:/^wrap:/}));await audit('open');
   await go(p.getByRole('button',{name:/apostrophe/}));
   for(const [j,opt] of [2,{factor:2,includeRoot:false}].entries()){
     await p.evaluate(enlargeText,opt);
     await audit('large-'+j,false);
     const dl=p.getByRole('button',{name:'download SVG'});
     await dl.scrollIntoViewIfNeeded();
     if(w===320&&j===1)await shot(p,prefix+'-large');
     const [d]=await Promise.all([p.waitForEvent('download',{timeout:4400}),go(dl)]);
     console.log('enlarged download',w,j,d.suggestedFilename(),await d.failure());
     await p.evaluate(restoreText);
   }
  }catch(e){console.error('FAIL audit',w,e);process.exitCode=1;await shot(p,prefix+'-failure-'+w)}
 }));
});
fs.writeFileSync('output/'+prefix+'.json',JSON.stringify(results,null,2));
