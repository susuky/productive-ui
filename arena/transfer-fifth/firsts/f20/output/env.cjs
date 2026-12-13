const {chromium} = require("playwright")
const fs = require("node:fs"), path = require("node:path"), http = require("node:http")
const root = path.resolve("site")
module.exports=async function work(test) {
 const server = http.createServer((req,res)=>{
   const file = path.join(root, req.url.slice(9) || 'index.html')
   if(!req.url.startsWith('/records/') || !file.startsWith(root) || !fs.existsSync(file)) return res.writeHead(404).end()
   res.writeHead(200, {"Content-Type":({'.js':'application/javascript','.css':'text/css','.html':'text/html'})[path.extname(file)]+';charset=utf-8'})
   fs.createReadStream(file).pipe(res)
 })
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 let browser
 try {
   browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
   const open = async(width,height)=>{
     const context = await browser.newContext({viewport:{width,height},isMobile:width<550,hasTouch:width<550})
     const page = await context.newPage()
     page.setDefaultTimeout(2500)
     page.on('pageerror',e=>console.log('PAGE ERROR',e.message))
     page.on('requestfailed',r=>console.log('FAILED',r.url()))
     page.snap=async(name,fullPage=false)=>page.screenshot({path:'output/'+name+'.png',fullPage})
     await page.goto('http://127.0.0.1:'+server.address().port+'/records/')
     return page
   }
   await test(open,browser)
 } finally { await browser?.close(); server.close() }
}
