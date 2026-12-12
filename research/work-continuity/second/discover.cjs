const {run,inputFile}=require('./browser.cjs');
run(async({page,base,press,snap,upload,w})=>{
await page.goto(base+'apps/area-studio/');
await press('#files');await upload('#restore',inputFile);
const a=await snap('sample',true);
if(w===1440)console.log(a.aria,await page.locator('#board').evaluate(b=>[...b.querySelectorAll('polygon,rect')].map(e=>e.outerHTML).slice(-5)));
await page.goto(base+'work/');
await press('[aria-label="Files for Stillwork"]');
console.log(w,await page.locator('[aria-label="Sample for Stillwork"]').evaluate(a=>a.outerHTML));
await snap('work-files');
await press('[aria-label="Stillwork Open app"]');
await page.waitForTimeout(450);
const b=await snap('inbox');
console.log(w,b.aria.slice(0,3100));
await press('summary[aria-label="Transfer"]'); await snap('transfer');
},[1440,320])
