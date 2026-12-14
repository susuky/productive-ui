const http=require("node:http"), path=require("node:path"), fs=require("node:fs");
const {chromium}=require('playwright')
module.exports=async function test(fn) {
 const server=http.createServer((req,res)=>{
   const file=req.url.slice('/test/'.length)||'index.html'
   const root=global.source||'site'
   if(!req.url.startsWith('/test/')||!/^[-a-z.0-9]+$/.test(file)||!fs.existsSync(root+'/'+file)){res.writeHead(404).end();return}
   res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'text/javascript','svg':'image/svg+xml'})[file.split('.').pop()]+';charset=utf-8')
   fs.createReadStream(root+'/'+file).pipe(res)
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 let browser;
 try {
   browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
   console.log('Browser',browser.version())
   const url='http://127.0.0.1:'+server.address().port+'/test/'
   const launch=async (width,height)=>{
     const phone=width<500
     const ctx=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,locale:'en-US',deviceScaleFactor:1})
     ctx.setDefaultTimeout(3500)
     await ctx.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
     const page=await ctx.newPage()
     page.on('pageerror',e=>console.error('pageerror',e))
     await page.goto(url)
     console.log(await page.evaluate(()=>[innerWidth,innerHeight,navigator.language,navigator.maxTouchPoints,devicePixelRatio]))
     return page
   }
   await fn({browser,url,launch})
 }finally{
   if(browser)await browser.close()
   server.close()
 }
}
