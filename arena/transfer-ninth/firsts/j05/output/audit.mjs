import {run,snap} from './browser.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {AxeBuilder} from '@axe-core/playwright';
import fs from 'node:fs';
const root = 'output/'+(process.argv[2]||'initial');
const audits = {};
await run(async visit=>{
  await Promise.all([[1440,900],[320,480],[390,640]].map(async([w,h])=>{
    const p=await visit(w,h);
    async function audit(label,scale=true) {
      const axe = (await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]);
      const native = await p.evaluate(auditInterface);
      const zoom = [];
      if(scale) for (let options of [2,{factor:2,includeRoot:false}]) {
        await p.evaluate(enlargeText,options);
        const data=await p.evaluate(auditInterface);
        const metrics=await p.evaluate(()=>[document.documentElement.scrollWidth,...['dialog','.sheet','footer','#target','#filter','#approve','#source','#project'].map(s=>{
          const n=document.querySelector(s); return [s,n.clientWidth,n.scrollWidth,n.clientHeight,n.scrollHeight,getComputedStyle(n).fontSize,n.getBoundingClientRect().bottom]
        })]);
        zoom.push({options,metrics,data});
        if(w===320&&options===2)await snap(p,process.argv[2]+'-'+label+'-large');
        await p.evaluate(restoreText);
      }
      audits[w+label]={axe,native,zoom};
      console.log(w,label,'axe',axe.map(v=>v[0]),'audit',JSON.stringify(native.findings).slice(0,350),'zoom',JSON.stringify(zoom.map(z=>[z.metrics[0],z.metrics[2],z.metrics[6],z.data.findings.length])));
    }
    await audit('catalog');
    await p.click('#review');
    await audit('review');
    await p.fill('#target','歡迎');
    await p.click('#approve');
    await audit('error',false);
    await p.keyboard.press('Escape');
    if(w===320){await p.click('#files');await audit('files',false)}
  }));
});
fs.writeFileSync(root+'-audit.json',JSON.stringify(audits,null,2));
