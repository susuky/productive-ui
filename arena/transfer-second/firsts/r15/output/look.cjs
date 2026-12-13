const {default:AxeBuilder}=require('@axe-core/playwright');
const fs=require('fs');
require('./run.cjs')(async(b,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const suffix=process.argv[2]||'';
 await Promise.all([[1366,810],[320,568],[390,844]].map(async([w,h])=>{
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:w<600,isMobile:w<600});
 const p=await ctx.newPage();p.setDefaultTimeout(3200);
 p.on('pageerror',e=>console.error(e.message));
 await p.goto(url+'site/');await p.waitForSelector('#list button');
 const shot=async(name)=>p.screenshot({path:'output/'+name+w+suffix+'.jpg',quality:82});
 await shot('new');
 const inspect=async(name)=>{
 const audit=await p.evaluate(auditInterface);
 const axe=await new AxeBuilder({page:p}).analyze();
 fs.writeFileSync('output/'+name+w+suffix+'.json',JSON.stringify({audit,axe:axe.violations},null,2));
 console.log(w,name,audit.findings.length,audit.findings.slice(0,2),axe.violations.map(v=>v.id),await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]));
 };
 await inspect('initial');
 await p.locator('#list button').nth(1).click();
 await p.locator('#right').click();
 await shot('alert');
 await inspect('active');
 await p.locator('summary').click();await shot('menu');
 await p.keyboard.press('Escape');
 for(const opt of [2,{factor:2,includeRoot:false}]){
 await p.evaluate(enlargeText,opt);
 const name=opt===2?'root':'fixed';
 await shot(name);const audit=await p.evaluate(auditInterface);
 fs.writeFileSync('output/'+name+w+suffix+'.json',JSON.stringify(audit,null,2));
 console.log(w,name,audit.findings.length,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]));
 await p.evaluate(restoreText);
 }
 await ctx.close();
 }));
});
