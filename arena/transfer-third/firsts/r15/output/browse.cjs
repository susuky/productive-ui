const { chromium } = require('playwright')
const { createServer }=require('node:http')
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve('site')
module.exports=async function test(callback){
  const server=createServer((req,res)=>{
    const name=req.url.replace(/^\/editor\/r15\//,'')||'index.html'
    const file=path.resolve(root,name)
    if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
    res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.html':'text/html','.json':'application/json'})[path.extname(file)]+'; charset=utf-8')
    fs.createReadStream(file).pipe(res)
  }).listen(0,'127.0.0.1')
  let browser
  try {
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--disable-gpu']})
    const url='http://127.0.0.1:'+server.address().port+'/editor/r15/'
    const page=await browser.newPage({viewport:{width:1366,height:820},locale:'zh-TW'})
    page.setDefaultTimeout(3000)
    page.on('pageerror',e=>console.error('pageerror',String(e)))
    await page.goto(url)
    await callback(page,browser,url)
  } finally {await browser?.close(); server.closeAllConnections(); server.close()}
}
