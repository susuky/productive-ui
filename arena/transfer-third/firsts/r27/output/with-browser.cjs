const {chromium}=require('playwright'), fs=require('node:fs'), http=require('node:http')
module.exports=async function run(func){
 const server=http.createServer((req,res)=>{
  const route=/^\/hotel\/inspection\/(site|input)\/([\w.-]+)?$/.exec(req.url)
  if(!route) return res.writeHead(404).end()
  const file=route[1]+'/'+(route[2]||'index.html')
  fs.readFile(file,(e,data)=>{
   if(e)return res.writeHead(404).end()
   res.writeHead(200,{'Content-Type':({'js':'text/javascript','css':'text/css','html':'text/html'})[file.split('.').pop()]+'; charset=utf-8'}).end(data)
  })
 })
 const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 try {
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
  const url='http://127.0.0.1:'+server.address().port+'/hotel/inspection/'
  const page=async(width,height,dir='site')=>{
   const phone=width<500
   const c=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,locale:'zh-TW'})
   const p=await c.newPage()
   p.setDefaultTimeout(4000)
   p.on('pageerror',e=>console.error(e))
   await p.goto(url+dir+'/')
   return p
  }
  await func({browser,page,url,fs})
 }finally{server.close();await browser.close()}
}
