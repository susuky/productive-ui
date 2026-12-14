const run = require('./browser.cjs');
const fs = require('node:fs');
const {AxeBuilder}=require('@axe-core/playwright');
const report = [];
const name=process.argv[2] || 'draft';
run(async({open,shot,sizes})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 for(const [w,h] of sizes) {
   const page=await open(w,h);
   const inspect=async state=>{
     const root=state==='loans'?'body':'#editor';
     const axe=(await new AxeBuilder({page}).analyze()).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])}));
     for (const factor of [1,2,{factor:2,includeRoot:false}]) {
       if (factor!==1) await page.evaluate(enlargeText,factor);
       const audit=await page.evaluate(auditInterface,{root,minTextPx:12,targetPx:24});
       const geom=await page.evaluate(root=>{
         const shown=el=>el.getBoundingClientRect().width>0;
         const text=el=>[el.id||el.tagName, getComputedStyle(el).fontSize];
         const all=[...document.querySelectorAll(root+' *')].filter(shown);
         const fields=all.filter(el=>el.matches('h1,h2,input,textarea,#newLoan,.member,#submitLoan,#review,#memberName')).slice(0,10).map(text);
         const wide=all.filter(el=>el.clientWidth>1&&el.scrollWidth>el.clientWidth+3&&el.tagName!=='svg').map(el=>[el.id||el.className||el.tagName,el.clientWidth,el.scrollWidth]).slice(0,8);
         const areas=all.filter(el=>el.matches('#results,#people,.paper,.toolbar,.edithead')).map(el=>[el.id||el.className,el.clientHeight,el.scrollHeight]);
         return {fields,wide,areas};
       },root);
       report.push({w,state,factor,audit,geom,axe:factor===1?axe:undefined});
       console.log(w,state,JSON.stringify(factor),'axe',factor===1?axe.map(a=>a.id):'',audit.findings.length,audit.findings.length?audit.findings[0]:'',geom.wide,geom.areas);
       if (w===320 && factor===2) await shot(page,name+'-big-'+state);
       if (factor!==1) await page.evaluate(restoreText);
     }
     fs.writeFileSync('output/'+name+'-audit.json', JSON.stringify(report,null,1));
   };
   await inspect('loans');
   if (w===1440) await page.keyboard.press('n');else await page.locator('#newLoan').tap();
   await inspect('members');
   await page.keyboard.type('M-007');
   if (w===1440) await page.keyboard.press('Enter');else await page.locator('#people button').tap();
   await page.keyboard.type('drill');
   if(w===1440){await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');}else await page.locator('#results button:nth-child(2)').tap();
   await inspect('pick');
   if(w!==1440){
     await page.locator('#review').tap();
     await inspect('review');
   }
   await page.context().close();
 }
});
