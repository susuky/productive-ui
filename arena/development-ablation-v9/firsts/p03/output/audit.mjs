import fs from 'node:fs';
import {run} from './session.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import AxeBuilder from '@axe-core/playwright';
const round=process.argv[2]||'first';
await run('site',async open=>{
for(let w of [320,390,1440]){
 const {p,act,snap,ctx}=await open(w);
 if(w<900)await act('#switch');
 await p.fill('#query','12.5');
 await act('[data-choose="C-018"]');
 await act('#go');
 for(let state of ['caller','sheet','editor']){
 if(state==='sheet'&&w<900)await act('#switch');
 if(state==='editor')await act('#rows [data-edit="C-018"]');
 const data={};
 let axe=await new AxeBuilder({page:p}).analyze();
 data.axe=axe.violations;
 console.log(w,state,'axe',JSON.stringify(axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target])));
 for(let scale of ['default','double','fixed']){
 const prefix=round+'-'+state+'-'+scale;
 if(scale!=='default')await p.evaluate(enlargeText,scale==='double'?2:{factor:2,includeRoot:false});
 const audit=await p.evaluate(auditInterface);
 const dims=await p.evaluate(()=>Array.from(document.querySelectorAll('body,header,main,#caller,#sheet,#rows,.cueRow,.details,.summary,.live,.following,.controls,.preview,.current,.rowTools,select,button,.fields,.dialogTop,.dialogBottom,dialog')).filter(n=>n.offsetWidth&&n.scrollWidth>n.clientWidth+1).map(n=>[n.id||n.className,n.clientWidth,n.scrollWidth]));
 console.log(w,state,scale,JSON.stringify([audit.findings.length,audit.findings[0],dims]).slice(0,630));
 data[scale]={audit,dims};
 await snap(prefix);
 if(scale!=='default')await p.evaluate(restoreText);
 }
 fs.writeFileSync('output/'+round+'-'+state+'-'+w+'.json',JSON.stringify(data,null,2))
 }
await ctx.close();
}
});
