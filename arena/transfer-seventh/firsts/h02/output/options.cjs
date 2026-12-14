require('./helper.cjs')(async({pageFor,viewports})=>{
 let page=await pageFor(viewports[2],'output/options.html#A');await page.screenshot({path:'output/A-fixed.png'});await page.close();
 page=await pageFor(viewports[2],'output/options.html#B');await page.screenshot({path:'output/B-fixed.png'});await page.close()
})