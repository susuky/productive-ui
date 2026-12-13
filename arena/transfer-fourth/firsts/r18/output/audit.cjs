const AxeBuilder=require('@axe-core/playwright').default;
const prefix=process.argv[2]||'a';
require('./browser.cjs')(async({url,page:p,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const result={};
 p.on('pageerror',e=>console.error(e));
 async function inspect(name,axe=true,shot=true){
   if(shot)await p.screenshot({path:'output/'+prefix+name+'.png'});
   const audit=await p.evaluate(auditInterface);
   const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations:[];
   result[name]={audit,violations};
   console.log(name,audit.findings.length,JSON.stringify(audit.findings[0]||''),violations.map(v=>v.id+': '+v.nodes[0].target+' '+v.nodes[0].failureSummary.slice(0,160)));
   fs.writeFileSync('output/'+prefix+'review.json',JSON.stringify(result,null,2));
 }
 async function enlarge(name){
   for(const root of [true,false]){
     const v=await p.evaluate(enlargeText,{factor:2,includeRoot:root});
     await inspect(name+(root?'double':'fixed'),false,root);
     await p.evaluate(restoreText);
   }
 }
 await p.goto(url+'site/');
 await inspect('start');
 await p.click('#sample');
 await p.waitForSelector('#rows li');
 await inspect('320');
 await p.locator('[data-id=p011] .open').click();
 await inspect('sheet');
 await enlarge('sheet');
 await p.click('#back');
 await p.fill('#query','Jordan');
 await p.selectOption('#session','all');
 await inspect('pair');
 await enlarge('pair');
 await p.click('#handoff');
 await inspect('files');
 await enlarge('files');
 await p.press('#closeFiles','Escape');
 await p.setViewportSize({width:390,height:844});
 await p.reload();
 await p.click('#clear');await p.selectOption('#session','下午');await p.evaluate(()=>scrollTo(0,0));
 await inspect('390',true);
 await p.setViewportSize({width:1360,height:870});
 await p.evaluate(()=>scrollTo(0,0));
 await inspect('desk');
 await enlarge('desk');
 await p.fill('#query','foo');
 await inspect('none');
});
