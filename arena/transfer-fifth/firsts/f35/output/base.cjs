const {chromium}=require('playwright'), path=require('node:path');
(async()=>{
const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']});
try {
const page=await browser.newPage({viewport:{width:1152,height:770}});
await page.goto('file://'+path.resolve('input/baseline/index.html'));
console.log(await page.locator('main').innerText());
await page.screenshot({path:'output/original.png'});
await page.locator('button[aria-label*="05-07"]').click();
await page.locator('#total').fill('8487.42'); await page.getByText('Save',{exact:true}).click();
console.log('Edited:',await page.locator('tr').nth(2).innerText()); await page.locator('#undo').click(); console.log('Restored:',await page.locator('tr').nth(2).innerText());
await page.setViewportSize({width:320,height:540}); await page.screenshot({path:'output/orig-phone.png'});
await page.locator('#meter').selectOption('G1'); console.log('Meter changed:',await page.locator('#entries').innerText());
} finally{await browser.close()}
})();
