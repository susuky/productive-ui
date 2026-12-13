const AxeBuilder=require('@axe-core/playwright').default;
require('./run.cjs')(async({browser,base,fs,desktop,phone})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const ctx=await browser.newContext({viewport:desktop,hasTouch:true});
 const p=await ctx.newPage();
 p.on('pageerror',e=>console.log('error',String(e)));
 p.setDefaultTimeout(2200);
 const shot=async(name,audit=false)=>{
 await p.screenshot({path:'output/'+name+'.png'});
 if(audit){
 const measured=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24});
 const axe=await new AxeBuilder({page:p}).analyze();
 console.log(name,measured.findings.slice(0,5),axe.violations.map(x=>[x.id,x.nodes.map(n=>n.target.join(' ')).slice(0,4)]),axe.incomplete.map(x=>x.id));
 fs.writeFileSync('output/'+name+'.json',JSON.stringify({measured,axe}));
 }
 };
 await p.goto(base+'site/');await shot('welcome',true);
 await p.locator('#preview').click();await p.waitForSelector('.record:visible');
 await p.reload();await shot('desk',true);
 for(const width of [861,960,961,1025,390,360,320]){
  await p.setViewportSize({width,height:width>420?770:568});
  await shot('w'+width,width===320);
  if(width===360){
   await p.locator('[data-id="p011"] .open').tap();
   await shot('edit',true);await p.locator('#close').tap();
  }
  console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('#query').clientWidth]));
 }
 await p.locator('#files').tap();await shot('files',true);await p.keyboard.press('Escape');
 for(const root of [true,false]){
  for(const edit of [false,true]){
   if(edit)await p.locator('[data-id="p011"] .open').tap();
   const result=await p.evaluate(enlargeText,{factor:2,includeRoot:root});
   fs.writeFileSync('output/large-'+root+'-'+edit+'.json',JSON.stringify(result));
   console.log('large',root,edit,await p.evaluate(()=>[document.documentElement.scrollWidth,...['html','body','h1#event','#undo strong','#query','#save','#sheet'].map(s=>{const e=document.querySelector(s);return [s,getComputedStyle(e).fontSize,e.scrollWidth,e.clientWidth]})]));
   await shot('large-'+root+'-'+edit);await p.evaluate(restoreText);if(edit)await p.keyboard.press('Escape');
  }
 }
})
