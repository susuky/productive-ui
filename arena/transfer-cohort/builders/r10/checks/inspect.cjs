const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.on('pageerror',e=>console.log('pageerror',e.message,e.stack));
 p.on('console',e=>console.log(e.type(),e.text().slice(0,180)));
 await p.goto('file://'+process.cwd()+'/app/index.html');
 await p.waitForTimeout(200);
 console.log(await p.evaluate(()=>[document.title,editor.getValue().length,chapters.map(c=>[c.title,c.line]),place,editor.getScrollInfo()]));
 await p.screenshot({path:'desktop.png'});
 for(const width of [390,320]){
   await p.setViewportSize({width,height:720}); await p.waitForTimeout(150);
   await p.screenshot({path:'mobile'+width+'.png'});
   await p.click('#navToggle'); await p.screenshot({path:'drawer'+width+'.png'});
   await p.click('#closePanel');
 }
 await browser.close();
})().catch(e=>{console.log(e);process.exit(1)});
