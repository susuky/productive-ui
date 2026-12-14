import {run,write} from './env.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import AxeBuilder from '@axe-core/playwright';
const stage=process.argv[2]||'audit';
const result={};
await run(async open=>{
  for(const width of [320,390,1440]){
    const p=await open(width);
    await p.locator('#review:enabled').waitFor();
    async function scan(kind,large=false) {
      await p.waitForTimeout(220);
      const name=kind+'-'+width;
      const axe=(await new AxeBuilder({page:p}).analyze()).violations.map(({id,nodes})=>({id,nodes:nodes.map(({target,failureSummary})=>({target,failureSummary}))}));
      const collect=async (where)=>{
        const metrics=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24});
        const overflow=await p.evaluate(()=>[...document.querySelectorAll('body,main,header,.overview,.catalog,.desk,.paper,.bar,.tools,.report,.decision,.options,.work,.history,button,select')].filter(e=>e.offsetWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth]));
        console.log(name,where,metrics.findings.slice(0,2),overflow.slice(0,6));
        if (where==='base')console.log('axe',axe.map(x=>[x.id,x.nodes[0]]));
        result[name+'-'+where]={metrics,overflow,...(where==='base'?{axe}:{})};
      };
      await collect('base');
      if(large){
        for(const includeRoot of [true,false]){
          await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot:false});
          await collect(includeRoot?'root':'text');
          if(width===320&&!includeRoot)await p.screenshot({path:'output/'+stage+'-enlarged-'+kind+'.png'});
          await p.evaluate(restoreText);
        }
      }
      await write(stage+'.json',result);
    }
    await scan('catalog',true);
    await p.click('#review');
    await scan('review',true);
    await p.fill('#target','a');
    await p.click('#approve');
    await scan('error');
    await p.click('#discard');
    await p.click('#cancel');
    await p.locator('.entry').first().click();
    await scan('single');
    await p.click('#cancel');
    await p.fill('#search','guide.hello');
    await p.click('#review');
    await p.click('#approve');
    await scan('completion');
    await p.context().close();
  }
});
