const {AxeBuilder}=require('@axe-core/playwright');
const {auditInterface}=require('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs');
require('./harness.cjs')(async(client,base,a,fs)=>{
for(const [w,h] of [[320,480],[390,640],[1440,900]]){
const page=await client(w,h),name='output/'+process.argv[2]+'-'+w+'-';
await page.locator('.marker[data-id=R03] .body-handle')[w===1440?'click':'tap']();
for(const stage of ['base','root','text','dialog']){
 if(stage==='dialog')await page.locator('#details')[w===1440?'click':'tap']();
 const enlarged=['root','text'].includes(stage);
 if(enlarged)await page.evaluate(enlargeText,stage==='root'?2:{factor:2,includeRoot:false});
 const audit=await page.evaluate(auditInterface);
 const violations=enlarged?[]:(await new AxeBuilder({page}).analyze()).violations;
 const bounds=await page.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth,height:innerHeight,deck:document.querySelector('#deck').offsetHeight}));
 fs.writeFileSync(name+stage+'.json',JSON.stringify({audit,violations,bounds},null,2));
 console.log(w,stage,bounds,'findings',audit.findings?.length,violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' ')).slice(0,8)]));
 await page.screenshot({path:name+stage+'.png',fullPage:enlarged});
 if(enlarged)await page.evaluate(restoreText);
}
await page.close();
}
})
