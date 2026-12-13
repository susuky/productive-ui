const {chromium}=require('playwright')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const base=process.cwd()
const makePage=async(browser,width,height,isMobile=false) => {
 const c=await browser.newContext({viewport:{width,height},isMobile,hasTouch:isMobile,acceptDownloads:true,locale:'zh-TW'})
 const page=await c.newPage()
 page.on('pageerror',err=>console.log('PAGEERROR',err.stack))
 page.on('console',e=>{if(e.type()==='error')console.log('CONSOLE',e.text().slice(0,160))})
 page.setDefaultTimeout(3500)
 return page
}
async function run(fn){
 const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://127.0.0.1').pathname.replace(/^\/any\/dir\//,'')
  const file=path.resolve(base,name.endsWith('/')?name+'index.html':name)
  if(!file.startsWith(base+'/')||!fs.existsSync(file)){res.writeHead(404);res.end();return}
  const mime={'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.html':'text/html'}
  res.setHeader('Content-Type',(mime[path.extname(file)]||'application/octet-stream')+';charset=utf-8')
  fs.createReadStream(file).pipe(res)
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 let browser
 try{
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu'],headless:true})
 await fn((...args)=>makePage(browser,...args),'http://127.0.0.1:'+server.address().port+'/any/dir/')
 }finally{await browser?.close();await new Promise(ok=>server.close(ok))}
}
module.exports=run
