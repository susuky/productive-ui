const {launch,snap,dump,storage,aria}=require('./helper.cjs');
launch(async({url,browser})=>{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.on('response',r=>console.log(r.status(),r.url()));page.on('pageerror',e=>console.log(e));
 await page.goto(url); await page.waitForTimeout(300); await snap(page,'01-home'); console.log(await aria(page));let state=await storage(page); dump('home',state); console.log(Object.keys(state.local),Object.keys(state.session));
});
