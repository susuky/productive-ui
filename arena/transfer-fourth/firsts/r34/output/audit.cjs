const AxeBuilder=require('@axe-core/playwright').default,fs=require('fs');
const save=(name,data)=>fs.writeFileSync('output/'+name+'.json',JSON.stringify(data));
require('./testbase.cjs')(async(browser,url)=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
for(const [width,height] of [[1366,800],[320,568]]){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<700});
 const p=await ctx.newPage();p.setDefaultTimeout(3000);
 p.on('pageerror',e=>console.log('pageerror',e));
 await p.goto(url);
 const audit=async state=>{
   const settings={root:'body',targetPx:24,minTextPx:12};
   const rendered=await p.evaluate(auditInterface,settings);
   const axe=await new AxeBuilder({page:p}).analyze();
   save(state+width,{settings,rendered,axe});
   console.log(width,state,axe.violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>n.target).join(' / ')]),axe.incomplete.map(a=>a.id),rendered.findings.slice(0,4));
 };
 await audit('empty');
 await p.locator('#sample').click(); await p.locator('#apply').click();await audit('working');
 for(const includeRoot of [true,false]){
   const key='text'+includeRoot+width;
   const stats=async state=> {
     console.log(width,includeRoot,state,await p.evaluate(()=>{
       const styles=['h1','.name','#add','#x'];
       const dim=el=>[el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight,getComputedStyle(el).fontSize];
       return [document.body.scrollWidth,...styles.map(s=>dim(document.querySelector(s)))];
     }));
     await p.screenshot({path:'output/'+key+state+'.jpg',quality:70});
   };
   const list=await p.evaluate(enlargeText,{factor:2,includeRoot});await stats('list');
   await p.locator('.edit').click();
   const changed=await p.evaluate(observeEnlargedText,'edit');
   await p.evaluate(restoreText);
   const editor=await p.evaluate(enlargeText,{factor:2,includeRoot});await stats('edit');
   await p.locator('#save').click();
   const saved=await p.evaluate(observeEnlargedText,'saved');
   save(key,{list,changed,editor,saved});
   await p.evaluate(restoreText);
 }
 await p.locator('.edit').click();await audit('edit');await p.locator('#x').fill('bad');await p.locator('#save').click();await audit('error');await ctx.close();
}
})
