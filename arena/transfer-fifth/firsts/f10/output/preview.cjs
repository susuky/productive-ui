const {chromium}=require('playwright')
const fs=require('fs')
const http=require('http')
const path=require('path')
async function preview(fn){
 const server=http.createServer((req,res)=>{
   let file=req.url.slice(13)
   if(!['index.html','app.css','app.js',''].includes(file)){res.writeHead(404);res.end();return}
   const mime=file.endsWith('js')?'text/javascript':file.endsWith('css')?'text/css':'text/html'
   res.writeHead(200,{'content-type':mime+'; charset=utf-8'})
   res.end(fs.readFileSync(path.resolve('site',file||'index.html')))
 })
 server.listen(0,'127.0.0.1')
 await new Promise(r=>server.on('listening',r))
 let browser
 try{
  browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']})
  await fn(browser,'http://127.0.0.1:'+server.address().port+'/tools/axial/')
 }finally{if(browser)await browser.close();server.close()}
}
module.exports=preview
if(require.main===module)preview(async(browser,url)=>{
 for(const width of [1360,390,320,768,600]){
  const page=await browser.newPage({viewport:{width,height:width>1000?900:844},isMobile:width<=600,hasTouch:width<=600})
  page.on('pageerror',e=>console.log('PAGE EXCEPTION',e.message))
  page.on('console',e=>console.log(e.type(),e.text()))
  await page.goto(url)
  await page.waitForTimeout(120)
  await page.screenshot({path:'output/screen-'+width+'.png',fullPage:true})
  console.log(width,await page.evaluate(()=>[document.documentElement.scrollWidth,document.body.scrollHeight,document.getElementById('values')?.innerText,[...document.querySelectorAll('input')].filter(el=>el.scrollWidth>el.clientWidth).map(el=>[el.value,el.clientWidth,el.scrollWidth])]))
  await page.close()
 }
})
