const assert=require('node:assert/strict');
const fs=require('node:fs');
require('./preview.cjs')(async(browser,url)=>{
 const page=await browser.newPage({viewport:{width:1440,height:960},serviceWorkers:'block'});
 page.on('pageerror',err=>console.error('ERROR',err));
 page.setDefaultTimeout(4000);
 const root='site/productive-ui/studies/frame-studio/';
 await page.goto(url);await page.waitForSelector('#total');
 await page.screenshot({path:'evidence/desktop.png'});
 await page.click('a[href="#try-print"]');
 await page.waitForFunction(()=>document.getElementById('title')?.value==='Mountain print');
 assert.equal(await page.textContent('#total'),'1,134');
 await page.click('.breakdown summary');
 for(const [id,file] of [['quote-download','print.html'],['export-job','print.json']]){
  const d=page.waitForEvent('download');
  await page.click('#'+id);const download=await d;
  console.log(download.suggestedFilename());
  await download.saveAs(root+'examples/'+file);
 }
 const record=JSON.parse(fs.readFileSync(root+'examples/print.json')).records[0];
 console.log(record.code,record.title,record.customer,record.width,record.height,record.photo.name);
 console.log(fs.readFileSync(root+'examples/print.html','utf8').replace(/<style>.*?<\/style>/,'').replace(/data:image[^"]+"/g,'art"'));
 await page.reload();await page.waitForSelector('#total');
 await page.screenshot({path:root+'studio.png'});
 await page.setViewportSize({width:375,height:812});await page.click('#back-list');
 await page.screenshot({path:'evidence/mobile.png'});
})
