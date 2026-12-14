import {run} from './tools.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import AxeBuilder from '@axe-core/playwright'
import {writeFile} from 'node:fs/promises'
const group=process.argv[2]||'one';
await run(async open=>{
 const results={};
 async function inspect(p,name,zoom=false) {
   const audit=await p.evaluate(auditInterface);
   const rect=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,innerHeight,document.documentElement.scrollHeight]);
   const violations=zoom?[]:(await new AxeBuilder({page:p}).analyze()).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])}));
   results[name]={rect,audit,violations};
   console.log(name,rect,JSON.stringify(audit).slice(0,325),JSON.stringify(violations).slice(0,290));
   await writeFile('output/'+group+'-audit.json', JSON.stringify(results,null,2))
 }
 for(const [w,h] of [[320,480],[1440,900],[390,640]]) {
  const p=await open(w,h);
  await p.waitForSelector('.stripe');
  await inspect(p,w+'-home');
  for(const [k,opts] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
    await p.evaluate(enlargeText,opts);
    await inspect(p,w+'-'+k,true);
    if(w===320&&k==='root')await p.screenshot({path:'output/'+group+'-large.png'})
    await p.evaluate(restoreText)
  }
  await p.locator('#stripe-1 .pick').click();
  await inspect(p,w+'-picker');
  await p.locator('#close').click();
  await p.locator(w>760?'#setup':'#config').click();
  await inspect(p,w+'-settings');
  await p.locator('#close').click();
  if(w===320) {
    await p.locator('#stockTab').tap();
    await inspect(p,w+'-stock');
    await p.locator('#share').tap();
    await p.locator('#winding').tap();
    await inspect(p,w+'-winding');
    await p.locator('#close').tap();
    await p.locator('#plans').tap();
    await inspect(p,w+'-plans');
  }
  await p.context().close();
 }
});
