const {chromium}=require('playwright');
const url='file://'+process.cwd()+'/app/index.html';
(async ()=>{
const browser=await chromium.launch();
await Promise.all([1440,1024,390,320,321].map(async width=>{
const page=await browser.newPage({viewport:{width:width===321?320:width,height:width===390?844:width===320?640:width===321?568:920},isMobile:width<400,hasTouch:width<400});
page.on('pageerror',e=>console.log(String(e)));
await page.goto(url);
await page.screenshot({path:'view'+(width===321?'320x568':width)+'.png'});
console.log(width,await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]));
}));
await browser.close()})();
