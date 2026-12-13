const run=require('./runner.cjs');
run(async(b,url)=>{
 const p=await b.newPage();p.on('pageerror',e=>console.log(e));p.setDefaultTimeout(2500);
 await p.goto(url);
 for(const [width,height] of [[1366,870],[390,730],[320,568]]){
 await p.setViewportSize({width,height});
 const snap=(name,fullPage=true)=>p.screenshot({path:'output/'+name+width+'.png',fullPage});
 await p.evaluate(()=>window.scrollTo(0,0));
 await snap('home');await p.locator('.contributor').first().click();await snap('edit',false);
 await p.keyboard.press('Escape');
 }
});
