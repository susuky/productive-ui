require('./runtime.cjs')(async({start,fs})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const AxeBuilder=require('@axe-core/playwright').default;
 async function inspect(p,name){
  await p.screenshot({path:'output/'+name+'.png'});
  const audit=await p.evaluate(auditInterface);
  const axe=(await new AxeBuilder({page:p}).analyze()).violations;
  fs.writeFileSync('output/'+name+'-audit.json',JSON.stringify({audit,axe},null,2));
  console.log(name,JSON.stringify(audit.findings).slice(0,700),axe.map(v=>[v.id,v.nodes[0].target]));
 }
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  const p=await start(w,h);await inspect(p,'initial-'+w);
  await p.locator('article[data-id="R03"] .row')[w<600?'tap':'click']();
  await p.screenshot({path:'output/bell-'+w+'.png'});
  if(w<600)await p.locator('article[data-id="R03"] .more').tap();
  await p.locator('article[data-id="R03"] .edit')[w<600?'tap':'click']();
  await inspect(p,'dialog-'+w);await p.click('#cancel');
  for(const [i,arg] of [2,{factor:2,includeRoot:false}].entries()){
   await p.evaluate(enlargeText,arg);
   console.log(w,'double',i,await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]));
   await p.screenshot({path:'output/large-'+w+'-'+i+'.png',fullPage:true});
   const audit=await p.evaluate(auditInterface);fs.writeFileSync('output/large-'+w+'-'+i+'-audit.json',JSON.stringify(audit,null,2));await p.evaluate(restoreText)
  }
  await p.context().close()
 }
})
