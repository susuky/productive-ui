const {AxeBuilder}=require('@axe-core/playwright');
const {auditInterface}=require('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs');
const fs=require('fs');
const prefix=process.argv[2]||'first';
const deep=process.argv[3]==='deep';
require('./run.cjs')(async ({open,snap,assert})=>{
 const report={};
 for(const width of [320,390,1440]) {
   const page=await open(width);
   let index=0;
   async function check(surface,keep=true){
     const key=width+'-'+surface;
     if (keep) await snap(prefix+'-'+key);
     const audit=await page.evaluate(auditInterface);
     let axe=[],enlargement=[];
     if (deep) {
       axe=(await new AxeBuilder({page}).analyze()).violations.map(v=>({id:v.id, n:v.nodes.length, issue:v.nodes[0].failureSummary,el:v.nodes[0].target}));
       for (const options of [2,{factor:2,includeRoot:false}]) {
         await page.evaluate(enlargeText,options);
         const test=await page.evaluate(auditInterface);
         const over=await page.evaluate(()=> [...document.querySelectorAll('body,dialog[open],#results,.reviewDetails,tr,.item')].filter(e=>e.offsetWidth>0 && e.scrollWidth-e.clientWidth>2).map(e=>[e.tagName,e.id||e.className,e.scrollWidth-e.clientWidth]));
         if(test.findings.length||over.length) enlargement.push({options,over,findings:test.findings});
         await page.evaluate(restoreText);
       }
     }
     report[key]={audit,axe,enlargement};
     console.log(key,audit.findings.length,axe.map(v=>v.id),enlargement.map(e=>[e.findings.length,e.over.slice(0,2)]));
     fs.writeFileSync('output/'+prefix+'-report.json',JSON.stringify(report,null,1));
   }
   await check('list');await page.click('#newLoan');
   await page.fill('#find','Jamie');await check('jamie',width===320);
   await page.locator('#results button').last().click();
   await page.fill('#find','drill');await page.locator('#results button').nth(1).click();await page.locator('#results button').nth(2).click();
   await check('drill',width!==390);
   await page.click('#review');await page.fill('#note','Pañol, case "B"\n週末前歸還。');
   await check('review');
   await page.click('#submitLoan');
   await page.waitForSelector('dialog[open]',{state:'hidden'});
   await page.locator('#loans tr:first-child button').first().click();
   await page.waitForSelector('#loans tr:first-child .back');
   await check('partial',width===320);
   await page.click('#filesButton');await check('files',false);
   await page.context().close();
 }
})
