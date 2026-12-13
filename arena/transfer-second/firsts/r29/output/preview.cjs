const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const folder=path.resolve('site');
const server=http.createServer((req,res)=>{
  let file=req.url.split('?')[0].split('/').pop()||'index.html'
  if(!['sample.json','app.js','style.css','index.html'].includes(file)){res.writeHead(404).end();return}
  const type={html:'text/html',css:'text/css',json:'application/json',js:'text/javascript'}[file.split('.').pop()]
  res.writeHead(200,{'Content-Type':type+';charset=utf-8'}).end(fs.readFileSync(path.join(folder,file)))
});
async function run(work){
  await new Promise(done=>server.listen(0,'127.0.0.1',done))
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']})
    await work(browser,'http://127.0.0.1:'+server.address().port+'/printshop/labels/')
  }finally{
    if(browser)await browser.close()
    server.close()
  }
}
module.exports=run;
if(require.main===module)run(async(browser,url)=>{
  for(const [width,height] of [[1440,900],[390,844],[320,568],[820,720]]){
    const page=await browser.newPage({viewport:{width,height},isMobile:width<700,hasTouch:width<900})
    page.on('pageerror',console.error)
    await page.goto(url)
    await page.locator('#paper [data-id]').first().waitFor({timeout:3000})
    await page.screenshot({path:'output/'+process.argv[2]+'-'+width+'.png'})
    console.log(width,height,await page.locator('#paper').boundingBox())
    await page.close()
  }
}).catch(e=>{console.error(e);process.exitCode=1})
