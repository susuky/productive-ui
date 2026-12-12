const {chromium} = require('playwright');
const http=require('node:http'),fs=require('node:fs');
async function run(test) {
  const server=http.createServer((req,res)=>{
    const file=({'/':'index.html','/index.html':'index.html','/night.json':'night.json','/night.css':'night.css','/night.js':'night.js','/plate.js':'plate.js'})[req.url];
    if (!file) return res.writeHead(404).end();
    res.setHeader('Content-Type',{'html':'text/html','css':'text/css','json':'application/json','js':'application/javascript'}[file.split('.')[1]]);
    res.end(fs.readFileSync(__dirname+'/'+file));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome'});
    console.log('Chrome',browser.version());
    const url='http://127.0.0.1:'+server.address().port+'/';
    await test(browser,url);
  } finally { if(browser) await browser.close(); server.close(); }
}
module.exports={run};
if(require.main===module) run(async(browser,url)=>{
  for (const [width,height] of [[1440,900],[390,640],[320,480]]) {
    const page=await browser.newPage({viewport:{width,height},isMobile:width<800,hasTouch:width<800});
    page.on('pageerror',e=>console.log(e));
    console.time('load');
    await page.goto(url);
    await page.locator('article').waitFor({timeout:5000});
    console.timeEnd('load');
    console.log(width,await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]));
    await page.screenshot({path:'check-'+width+'.jpg',type:'jpeg',quality:90,fullPage:true});
    await page.close();
  }
});
