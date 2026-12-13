import {run,announcement,draft} from './runner.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {AxeBuilder} from '@axe-core/playwright';
import fs from 'node:fs';
const tag=process.argv[2];
await run(async(tab,url,errors)=>{
 for (const [width,height] of [[1280,760],[320,480],[390,590]]){
  const p=await tab(width,height),folder="output/"+tag+"-"+width;
  async function audit(stage,root,axe=true) {
    const rendered=await p.evaluate(auditInterface,{root});
    let violations=[];
    if(axe) {
     const report=await new AxeBuilder({page:p}).include(root).analyze();
     violations=report.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
    }
    const geometry=await p.evaluate(root=>[...document.querySelectorAll(root+' button, '+root+' input')].filter(e=>e.offsetWidth).map(e=>{
      const r=e.getBoundingClientRect();
      return [e.id||e.innerText,r.x,r.y,r.right,r.bottom,getComputedStyle(e).fontSize]
    }),root);
    console.log(width,stage,[...new Set(rendered.findings.map(x=>x.rule))],violations.map(v=>v.id));
    fs.writeFileSync(folder+'-'+stage+'.json',JSON.stringify({rendered,violations,geometry},null,2));
    if(stage.includes("200"))await p.screenshot({path:folder+'-'+stage+'.png'});
  }
  await p.evaluate(t=>editor.setValue(t),announcement);
  await audit('bar','#navbar');
  if (width === 320) {
    await p.evaluate(enlargeText,2);await audit('bar-200','#navbar',false);await p.evaluate(restoreText);
    await p.evaluate(enlargeText,{factor:2,includeRoot:false});await audit('bar-static200','#navbar',false);await p.evaluate(restoreText);
    await p.tap('#more-button');await audit('tools','#navbar');await p.tap('#more-button');
  }
  await p.click('#versions-button');
  await p.fill('#version-name','Approved');await p.press('#version-name','Enter');await p.click('#close-versions');
  await p.evaluate(t=>editor.setValue(t),draft);
  await p.click('#versions-button');await audit('library','#versions');
  if(width===320) {
   await p.evaluate(enlargeText,2);await audit('library-200','#versions',false);await p.evaluate(restoreText);
   await p.evaluate(enlargeText,{factor:2,includeRoot:false});await audit('library-static200','#versions',false);await p.evaluate(restoreText);
  }
  await p.click('.snapshot');await audit('compare','#versions');
  if(width!==390) {
    await p.evaluate(enlargeText,2);await audit('compare-200','#versions',false);await p.evaluate(restoreText);
    await p.evaluate(enlargeText,{factor:2,includeRoot:false});await audit('compare-static200','#versions',false);await p.evaluate(restoreText);
  }
  if(width<600)await p.click('#all-versions');
  await p.setInputFiles('#version-file',{name:'handoff.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({draft,versions:[]}))});
  await p.waitForSelector('#import-confirm[open]');await audit('confirm','#import-confirm');
  await p.click('#cancel-import');
  await p.click('.snapshot');await p.click('#restore-version');
  await audit('toast','#restore-note');
  await p.context().close();
 }
});
