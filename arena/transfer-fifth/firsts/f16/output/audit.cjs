const run=require('./runner.cjs'),fs=require('fs');
const {default:AxeBuilder}=require('@axe-core/playwright');
run(async(b,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const out=[];
 for(const [width,height] of [[1366,870],[390,730],[320,568]]){
 const ctx=await b.newContext({viewport:{width,height},hasTouch:width<500,isMobile:width<500});
 const p=await ctx.newPage();p.on('pageerror',e=>console.log(e));p.setDefaultTimeout(3800);
 await p.goto(url);
 const step=async(stage,axe=true,enlarged=false)=>{
   const audit=await p.evaluate(auditInterface);
   const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(x=>({id:x.id,desc:x.help,nodes:x.nodes.map(n=>[n.target,n.failureSummary])})):[];
   out.push({width,stage,audit,violations});
   const findings=[...new Set(audit.findings.map(f=>f.rule))];
   console.log(width,stage,JSON.stringify(findings),JSON.stringify(violations.map(x=>x.id)), 'scrollWidth',await p.evaluate(()=>document.documentElement.scrollWidth));
   await p.screenshot({path:'output/'+stage+'-'+width+'.png',fullPage:!await p.locator('dialog').isVisible()});
 };
 for(const stage of ['main','edit']){
  if(stage==='edit')await p.locator('.contributor').nth(1).click();
  await step(stage);
  for(const [suffix,opt] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
    await p.evaluate(enlargeText,opt);
    await step(stage+'-'+suffix,false,true);
    await p.evaluate(restoreText);
  }
  if(stage==='edit')await p.keyboard.press('Escape');
 }
 for(const key of ['import','files','version','compare','export']){
   await p.locator('main [data-do='+key+'],nav [data-do='+key+']').first().click();
   await step(key);
   if(key==='version')await p.locator('dialog button[type=submit]').click();
   else await p.keyboard.press('Escape');
 }
 await ctx.close();
 fs.writeFileSync('output/audit.json',JSON.stringify(out,null,2));
 }
});
