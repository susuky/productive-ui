const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const dims=[[1440,900],[390,640],[320,480]]
module.exports=async (dir, cb)=>{
 const server=http.createServer((req,res)=>{
    let pathname=new URL(req.url,'http://127.0.0.1').pathname
    let file=path.join(dir,pathname.endsWith('/')?pathname+'index.html':pathname)
    if(!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
    const ext=path.extname(file).slice(1)
    res.writeHead(200,{'Content-Type':({js:'text/javascript',html:'text/html; charset=utf-8',css:'text/css',wasm:'application/wasm',png:'image/png',svg:'image/svg+xml'})[ext]||'application/octet-stream'})
    fs.createReadStream(file).pipe(res)
 })
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 let browser
 try{
 browser=await chromium.launch({args:['--disable-gpu']})
 const origin='http://127.0.0.1:'+server.address().port
 async function newPage([width,height]){
   const context=await browser.newContext({viewport:{width,height},locale:'en-US',isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1,acceptDownloads:true})
   const page=await context.newPage()
   page.setDefaultTimeout(4600)
   await context.route('**/*',route=>{let url=new URL(route.request().url());if(url.origin===origin)return route.continue();console.log('EXTERNAL',url.href);return route.abort()})
   page.on('pageerror',err=>console.log('PAGE ERROR',err.message))
   page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())})
   return page
 }
 await cb(origin+'/',newPage,dims)
 }finally{await browser?.close();server.close()}
}
