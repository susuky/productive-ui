const {chromium}=require('playwright')
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http')
const types={'.html':'text/html','.js':'application/javascript','.wasm':'application/wasm','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'}
module.exports=async function run(root,fn){
 const server=http.createServer(async(req,res)=>{
   try{
     let file=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)
     if (!file.startsWith('local/sqlime/'))throw Error()
     file=path.join(root,file.slice(13)+(file.endsWith('/')?'index.html':''))
     if(!file.startsWith(root+'/'))throw Error()
     const data=await fs.readFile(file)
     res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream')
     res.end(data)
   }catch{res.writeHead(404).end()}
 })
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 const origin='http://127.0.0.1:'+server.address().port, url=origin+'/local/sqlime/'
 let browser
 try{
   browser=await chromium.launch({args:['--disable-gpu']})
   const open=async(width=1440,height=900)=>{
     const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,hasTouch:width<500,isMobile:width<500,acceptDownloads:true})
     await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())
     const page=await context.newPage()
     page.setDefaultTimeout(4000)
     page.on('pageerror',e=>console.log('Page error',e.message))
     return page
   }
   await fn({open,url,fs})
 }finally{await browser?.close();server.closeAllConnections();server.close()}
}
