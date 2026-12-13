const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright')
const base=path.resolve(__dirname,'../..'), aliases=['Z09','Z17','Z34','Z28'], vp=[[1440,900],[390,640],[320,480]]
const openServer=async(fn)=>{
 const server=http.createServer((req,res)=>{
  let f=path.join(base,decodeURIComponent(new URL(req.url,'http://localhost').pathname))
  if(![...aliases,'original'].some(a=>f.startsWith(path.join(base,a)+'/')))return res.writeHead(404).end()
  if(f.endsWith('/'))f+='index.html'
  fs.readFile(f,(e,b)=>{if(e)return res.writeHead(404).end();res.setHeader('content-type',({'.mjs':'application/javascript','.js':'application/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.gif':'image/gif','.wasm':'application/wasm'})[path.extname(f)]||'application/octet-stream');res.end(b)})
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']})
 try{await fn(browser,'http://127.0.0.1:'+server.address().port)}finally{await browser.close();server.close()}
}
const client=(browser,width,height)=>browser.newContext({viewport:{width,height},locale:'en-US',isMobile:width<500,hasTouch:width<500,acceptDownloads:true})
module.exports={fs,path,base,aliases,vp,openServer,client}
