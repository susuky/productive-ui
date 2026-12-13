import {run,fs} from './host.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import AxeBuilder from '@axe-core/playwright';
const prefix=process.argv[2]||'initial';
await run(async client=>{
  for(const [w,h] of [[320,480],[390,640],[1440,900]]){
    const p=await client(w,h);
    const shot=name=>p.screenshot({path:'output/'+prefix+'-'+w+'-'+name+'.png'});
    const report=async name=>{
      const geometry=await p.evaluate(()=>Object.fromEntries(['#paper','#warning','#identity','#list','#nudge','#geometry','#project','.properties','body'].map(id=>{
        const e=document.querySelector(id),{x,y,width,height}=e.getBoundingClientRect();return [id,[x,y,width,height,e.scrollWidth,e.scrollHeight]];
      })));
      const audit=await p.evaluate(auditInterface);
      console.log(name,w,JSON.stringify(geometry),'audit',JSON.stringify(audit).slice(0,300));
      const axe=(await new AxeBuilder({page:p}).analyze()).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])}));
      console.log('axe',axe.map(v=>[v.id,v.nodes.length]));
      fs.writeFileSync('output/'+prefix+'-'+w+'-'+name+'.json',JSON.stringify({geometry,audit,axe},null,2));
    };
    await shot('start');
    await report('start');
    await p.locator('#list button').nth(1)[w===1440?'click':'tap']();
    const field=p.locator('[name=x]');
    await field.fill('94');
    await field.press('Enter');
    await shot('overlap');
    await report('overlap');
    for(const opt of [2,{factor:2,includeRoot:false}]){
      const key=opt===2?'root':'fixed';
      const enlarged=await p.evaluate(enlargeText,opt);
      await shot(key);
      const audit=await p.evaluate(auditInterface);
      fs.writeFileSync('output/'+prefix+'-'+w+'-'+key+'.json',JSON.stringify({enlarged,audit},null,2));
      await p.evaluate(restoreText);
    }
    await p.context().close();
  }
});
