const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs')
const assert=require('node:assert/strict')
module.exports=async function run(callback){
  const server=http.createServer((req,res)=>{
    const name=req.url.split('/').pop()||'index.html'
    const type={'index.html':'text/html','style.css':'text/css','app.js':'text/javascript'}[name]
    if(!type){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});res.end(fs.readFileSync('site/'+name))
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  let browser
  try{
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox'],headless:true})
    const make=async(width=1366,height=900,mobile=width<731)=>{
      const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true})
      const errors=[]
      page.on('pageerror',e=>{console.log('page error',e);errors.push(e.message)})
      page.on('request',req=>{if(!req.url().startsWith('http://127.0.0.1:'))errors.push(req.url())})
      page.setDefaultTimeout(3200)
      await page.goto('http://127.0.0.1:'+server.address().port+'/nested/subdir/')
      return {page,errors}
    }
    await callback(make,assert)
  }finally{if(browser)await browser.close();server.close()}
}

