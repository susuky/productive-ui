const stamp=process.argv[2]||'first';
require('./env.cjs')(async({open,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const {default:AxeBuilder}=require('@axe-core/playwright');
 for(const [w,h] of [[1440,900],[390,640],[320,480]]) {
  const p=await open(w,h);await p.waitForSelector('.region');const take=async name=>p.screenshot({path:'output/'+stamp+'-'+w+'-'+name+'.png'});
  await take('main');await p.locator('article[data-id=R03] .choose').click();await take('selected');
  const check=async name=>{
   const audit=await p.evaluate(auditInterface),axe=(await new AxeBuilder({page:p}).analyze()).violations;
   console.log(w,name,'axe',axe.map(v=>[v.id,v.nodes.length]),'audit',JSON.stringify(audit.findings)?.slice(0,420));
   fs.writeFileSync('output/'+stamp+'-'+w+'-'+name+'.json',JSON.stringify({audit,axe},null,2));
  };
  await check('active');
  for(const [method,options] of [['root',2],['text',{factor:2,includeRoot:false}]]){
   const scale=await p.evaluate(enlargeText,options);
   await take(method);
   const size=await p.evaluate(()=>({width:document.documentElement.scrollWidth,view:innerWidth,root:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize}));
   console.log(w,method,size);
   const audit=await p.evaluate(auditInterface);fs.writeFileSync('output/'+stamp+'-'+w+'-'+method+'.json',JSON.stringify({size,scale,audit},null,2));
   await p.evaluate(restoreText);
  }
  await p.click('#edit');await p.fill('#note','East gate, "钟"\nunconfirmed');await take('editor');await check('draft');
  await p.context().close();
 }
})
