const {chromium} = require('playwright');
const {pathToFileURL} = require('url');
const path = require('path');
(async()=>{
 const b=await chromium.launch({headless:true});
 const page=await b.newPage();
 page.on('pageerror',e=>console.error(e));
 await page.goto(pathToFileURL(path.resolve('app/index.html')).href);
 for(const width of [1440,1280,1100,1024,800,760,721,640,390,320]){
  await page.setViewportSize({width,height:900});
  console.log(width,await page.evaluate(()=>[document.documentElement.scrollWidth,...['.mast','.layout','.board','#position','.foot'].map(s=>[document.querySelector(s)?.offsetWidth,document.querySelector(s)?.offsetHeight])]));
  if([1440,1100,760,390,320].includes(width))await page.screenshot({path:'checks/'+width+'.png',fullPage:true});
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
