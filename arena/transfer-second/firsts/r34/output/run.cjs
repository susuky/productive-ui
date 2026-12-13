const { chromium }=require('playwright')
const fs=require('fs'),http=require('http')
module.exports=async function run(task) {
 const server=http.createServer((req,res)=>{
   const m=req.url.match(/^\/desk\/(input|site)\/([.\w-]*)$/)
   if(!m) return res.writeHead(404).end()
   const file=m[1]+'/'+(m[2]||'index.html')
   if(!fs.existsSync(file)) return res.writeHead(404).end()
   res.writeHead(200,{'Content-Type':({'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json'})[file.split('.').pop()]+'; charset=utf-8'})
   res.end(fs.readFileSync(file))
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let browser
 try {
   browser=await chromium.launch({headless:true,args:['--disable-gpu']})
   const visit=async(width,height,folder='site')=>{
     const ctx=await browser.newContext({viewport:{width,height},isMobile:width<721,hasTouch:width<721})
     const p=await ctx.newPage()
     await p.goto('http://127.0.0.1:'+server.address().port+'/desk/'+folder+'/')
     await p.waitForSelector('[data-id]',{timeout:4000})
     p.setDefaultTimeout(3000); p.setDefaultNavigationTimeout(5000)
     return p
   }
   await task(visit,browser)
 } finally { await browser?.close(); server.closeAllConnections(); server.close() }
}
