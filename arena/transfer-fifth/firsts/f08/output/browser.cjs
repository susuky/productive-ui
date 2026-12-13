const {chromium}=require('playwright')
const {readFile}=require('node:fs/promises')
const {createServer}=require('node:http')
const path=require('node:path')
const assert=require('node:assert/strict')
module.exports=async function run(callback){
  const server=createServer(async (req,res)=>{
    const file=req.url.slice('/local/log/'.length)
    const mime={'index.html':'text/html','log.css':'text/css','log.js':'application/javascript'}
    if(!Object.hasOwn(mime,file)) {res.writeHead(404);res.end();return}
    const source=await readFile(path.join(__dirname,'..','site',file))
    res.writeHead(200,{'Content-Type':mime[file]+';charset=utf-8'})
    res.end(source)
  })
  let browser
  const errors=[]
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    const url='http://127.0.0.1:'+server.address().port+'/local/log/index.html'
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
    const open=async (width=1280,height=900,touch=width<700)=>{
      const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,timezoneId:'America/New_York'})
      page.setDefaultTimeout(3500)
      page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
      page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:')&&!r.url().startsWith('blob:')) errors.push(r.url())})
      await page.goto(url)
      return page
    }
    await callback(open)
    assert.deepEqual(errors,[])
  }finally {
    if(browser)await browser.close()
    server.close()
  }
}
