const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
const b=await chromium.launch({headless:true,args:['--disable-gpu']});
const p=await b.newPage();p.setDefaultTimeout(3000);p.on('pageerror',e=>console.log(e));
const start="http://127.0.0.1:36104/productive-ui/studies/frame-studio/";
await p.goto(start+'#import');
await p.locator('#data-dialog').waitFor();
const base='site/productive-ui/studies/frame-studio/quote/';
await p.setInputFiles('#import-file',base+'pine-ridge.json');
await p.click('#confirm-action');
console.log(await p.locator('body').innerText());
const [d]=await Promise.all([p.waitForEvent('download'),p.click('#quote-download')]);
await d.saveAs(base+'pine-ridge.html');
await p.screenshot({path:'evidence/draft.png'});
await b.close();
})().catch(e=>{console.error(e);process.exit(1)})
