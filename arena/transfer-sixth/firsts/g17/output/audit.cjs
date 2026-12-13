const fs=require('fs');
const {default:AxeBuilder}=require('@axe-core/playwright');
const pass=process.argv[2] || 'audit1';
const write=(name,object)=>fs.writeFileSync('output/'+pass+'-'+name+'.json',JSON.stringify(object,null,2));
require('./common.cjs')(async ({open,sizes})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 for(const size of sizes) {
  const p=await open(size),w=size[0];
  const shot=id=>p.screenshot({path:'output/'+pass+'-'+w+'-'+id+'.png'});
  async function inspect(id){
   const result=await p.evaluate(auditInterface);
   const {violations}=await new AxeBuilder({page:p}).analyze();
   write(w+'-'+id,{...result,violations});
   console.log(w,id,'audit',result.findings?.length,result.findings?.slice(0,3),'axe',violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]));
  }
  await shot('initial');await inspect('initial');
  await p.locator('#neighbor')[w===1440?'click':'tap']();
  await p.locator('[name=x]').fill('99');await p.keyboard.press('Enter');
  await shot('overlap');await inspect('overlap');
  if(w<600) {
   await p.locator('#show-list').tap();await shot('list');await inspect('list');await p.locator('#close-list').tap();
   await p.locator('#show-text').tap();await shot('text');await inspect('text');await p.locator('#show-text').tap();
  }
  for(const [name,level] of [['large',2],['fixed',{factor:2,includeRoot:false}]]){
   const result=await p.evaluate(enlargeText,level);
   await shot(name);
   const bounds=await p.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,h:innerHeight,full:document.documentElement.scrollHeight,sheet:document.querySelector('#paper').getBoundingClientRect().toJSON(),root:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize}));
   const audit=await p.evaluate(auditInterface);write(w+'-'+name,{result,bounds,audit});
   console.log(w,name,bounds,'findings',audit.findings?.length);
   await p.evaluate(restoreText);
  }
  await p.context().close()
 }
});
