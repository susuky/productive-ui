const {chromium}=require('playwright'),mod=require('@axe-core/playwright'),Axe=mod.default||mod.AxeBuilder,fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const ctx=await b.newContext({viewport:{width:320,height:480},hasTouch:true,isMobile:true});
 const p=await ctx.newPage();
 const url='https://susuky.github.io/productive-ui/work/';
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);
 const audit=await new Axe({page:p}).analyze();
 const records=await p.locator('a:visible').evaluateAll(els=>els.filter(a=>a.querySelector('h2')||a.matches('.brand')||a.closest('footer')).map(a=>({visible:a.innerText.replace(/\s+/g,' ').replace(' ↗',''),name:a.getAttribute('aria-label'),height:Math.round(a.getBoundingClientRect().height)})));
 const violations=audit.violations.map(v=>({id:v.id,impact:v.impact,count:v.nodes.length,targets:v.nodes.map(n=>n.target[0])}));
 const result={url,time:new Date().toISOString(),chrome:b.version(),axe:audit.testEngine.version,violations,records};
 console.log(violations.map(v=>[v.id,v.count]),records.slice(0,3),records.slice(-4));
 if(process.argv[2])fs.writeFileSync(__dirname+'/'+process.argv[2]+'.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'});
 } finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

