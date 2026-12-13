const fs=require('fs'),assert=require('assert/strict')
require('./browser.cjs')('site',async (b,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 const {default:AxeBuilder}=require('@axe-core/playwright')
 for(const [width,height] of [[1366,768],[390,730],[320,568]]){
   const c=await b.newContext({viewport:{width,height},hasTouch:width<600})
   const p=await c.newPage();p.setDefaultTimeout(3000);
   p.on('pageerror',e=>console.log('error',e.message));await p.goto(url);await p.waitForTimeout(600);
   console.log(width,await p.locator('#error').innerText(), await p.locator('#nodeid').innerText(),await p.locator('.node').count(), await p.locator('#review').boundingBox());
   await p.screenshot({path:'output/s'+width+'.png'});
   if(width===390)continue;
   const audit=await p.evaluate(auditInterface);
   const axe=await new AxeBuilder({page:p}).analyze();
   console.log('audit',JSON.stringify(audit).slice(0,220),'axe',axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]));
   fs.writeFileSync('output/audit'+width+'.json',JSON.stringify({audit,axe:axe.violations},null,2));
   for(const [idx,opt] of [2,{factor:2,includeRoot:false}].entries()){
     await p.evaluate(enlargeText,opt);
     await p.screenshot({path:'output/large'+width+'-'+idx+'.png'});
     console.log('large',await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('#review').clientHeight,document.querySelector('#note').clientHeight]));
     await p.evaluate(restoreText)
   }
   await c.close()
 }
})
