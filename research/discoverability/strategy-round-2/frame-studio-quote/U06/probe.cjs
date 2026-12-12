const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 console.log(browser.version());
 const targets={public:'https://susuky.github.io/productive-ui/studies/frame-studio/',pilt:'https://piltjaraam.ee/en/frame-order',imageq:'https://image-q.com.tw/framing-quote/',framebridge:'https://www.framebridge.com/pages/pricing',austin:'https://www.austingallery.org/blog/custom-framing-cost-calculator'};
 await Promise.all(Object.entries(targets).map(async ([site,url])=>{
 const p=await browser.newPage({viewport:{width:1280,height:800}});
 const start=Date.now();
 try{
 const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:4500});
 await p.waitForTimeout(600);
 const report={url,final:p.url(),status:r.status(),date:new Date(),elapsed:Date.now()-start,title:await p.title(),text:(await p.locator('body').innerText()).slice(0,2100),inputs:await p.locator('input,select').evaluateAll(els=>els.slice(0,32).map(e=>e.outerHTML.slice(0,185)))};
 fs.writeFileSync('evidence/'+site+'.json',JSON.stringify(report,null,2));
 console.log(site,report.status,report.elapsed,report.text.slice(0,490));
 }catch(e){fs.writeFileSync('evidence/'+site+'.json',JSON.stringify({url,date:new Date(),elapsed:Date.now()-start,error:String(e)}));console.log(site,String(e))}
 await p.close();
 }));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
