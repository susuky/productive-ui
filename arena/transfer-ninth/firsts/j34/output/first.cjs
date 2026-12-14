module.exports=async({page,shot})=>{await shot('warp'); console.log(await page.locator('#stats').innerText())}
