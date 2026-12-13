const fs=require('fs');
require('./server.cjs')(async(browser,url)=>{
 const p=await browser.newPage({viewport:{width:1280,height:780}});
 p.setDefaultTimeout(2500);
 p.on('pageerror',e=>console.log(e.stack));
 p.on('console',e=>console.log(e.type(),e.text().slice(0,180)));
 await p.goto(url);await p.waitForTimeout(500);
 console.log(await p.locator('body').innerText(),await p.locator('.node.active').count());
 for(const [width,height] of [[1280,780],[390,780],[320,568]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(300);
  console.log(width,await p.locator('#review').boundingBox(),await p.locator('.node.active').boundingBox());
  await p.screenshot({path:'output/first-'+width+'.png'});
 }
});
