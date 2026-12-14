const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs');
require('./run.cjs')(async({open,snap})=>{
const page=await open(320);
async function enlarge(name){
 await page.evaluate(enlargeText,{factor:2,includeRoot:false});
 console.log(name,await page.evaluate(()=>Array.from(document.querySelectorAll('body,dialog[open],#results,.reviewDetails,.title,#tray,#identity,form .actions')).map(e=>[e.className||e.id,e.offsetHeight,e.scrollHeight])));
 await snap('zoom-'+(process.argv[2] || '')+name);await page.evaluate(restoreText)
}
await snap('short-list');
await enlarge('list');
await page.click('#newLoan');await page.fill('#find','m-007');await page.click('#results button');
await page.fill('#find','drill');await page.locator('#results button').nth(1).click();await page.locator('#results button').nth(2).click();
await enlarge('tools');
await page.click('#review');await page.fill('#note','Pañol, case "B"\n週末前歸還。');await snap('short-review');await enlarge('review');
})
