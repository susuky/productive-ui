const {serve}=require('./serve.cjs');serve(async(browser,url)=>{
 const p=await browser.newPage({viewport:{width:1366,height:900}});p.setDefaultTimeout(3000);await p.goto(url);
 console.log((await p.locator('#sessions').ariaSnapshot()).slice(0,2300));console.log(await p.locator('#sessions').locator('article').first().evaluate(el=>el.outerHTML.slice(0,3600)));
 await p.setViewportSize({width:320,height:690});console.log((await p.locator('#sessions').ariaSnapshot()).slice(0,1400));
})
