require('./runner.cjs')(async (browser,url)=>{
for(const [width,height] of [[1440,900],[390,844]]){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600});p.setDefaultTimeout(2000);
 p.on('pageerror',e=>console.log('ERROR',e.message,e.stack));
 await p.goto(url);await p.waitForTimeout(600);
 console.log(await p.locator('body').innerText().then(s=>s.slice(-500)));
 const shot=async tag=>p.screenshot({path:'output/'+tag+'-'+width+'.png'});
 await shot('home');
 if(await p.locator('g.node').count()){
 const n=p.locator('[data-node-id="review_design"]');
 if(width<600)await n.tap(); else await n.click();await p.waitForTimeout(200);
 await shot('selected');console.log('selected',await p.locator('#identity').innerText(),await p.locator('#lists').innerText(),await p.evaluate(()=>history.state?.workspace?.view));
 }
 }
});
