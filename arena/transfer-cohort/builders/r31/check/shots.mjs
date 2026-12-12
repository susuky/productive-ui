import {chromium} from 'playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import AxeBuilder from '@axe-core/playwright';
const b=await chromium.launch();
for(const [width,height] of [[1280,850],[390,780],[320,568]]){
 const ctx=await b.newContext({viewport:{width,height}});
 const p=await ctx.newPage();
 p.on('pageerror',console.error);
 await p.goto('file://'+process.cwd()+'/app/index.html');
 await p.screenshot({path:'check/frame'+width+'.png',fullPage:true});
 for(const factor of [1,2,{factor:2,includeRoot:false}]){
   if(factor!==1) await p.evaluate(enlargeText,factor);
   const a=await p.evaluate(auditInterface);
   console.log(width,factor,await p.evaluate(()=>document.body.scrollWidth),JSON.stringify(a.findings).slice(0,590),a.findings?.length);
   if(factor!==1)await p.evaluate(restoreText);
 }
 if(width===1280 || width===320) {
 const results=await new AxeBuilder({page:p}).analyze();
 console.log('axe',results.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary]));
 }
 await ctx.close();
}
await b.close();
