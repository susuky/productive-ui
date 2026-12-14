const {chromium} = require('playwright')
const fs = require('node:fs')
const http = require('node:http')
const prefix='/notes/editor/'
const mime={js:'text/javascript',html:'text/html',json:'application/json',wav:'audio/wav',css:'text/css',svg:'image/svg+xml'}
module.exports=async function run(test,dir='site'){
 const server=http.createServer((req,res)=>{
   let file=new URL(req.url,'http://localhost').pathname.slice(prefix.length)||'index.html'
   if(!/^[\w.-]+$/.test(file)||!fs.existsSync(dir+'/'+file))return res.writeHead(404).end()
   const raw=fs.readFileSync(dir+'/'+file)
   const headers={'Content-Type':mime[file.split('.').at(-1)]}
   if(req.headers.range){const start=Number(req.headers.range.split('=')[1].split('-')[0]);headers['Content-Range']='bytes '+start+'-'+(raw.length-1)+'/'+raw.length;res.writeHead(206,headers).end(raw.slice(start))}
   else res.writeHead(200,headers).end(raw)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port+prefix
 let browser
 try{
   browser=await chromium.launch({headless:true,args:['--disable-gpu']})
   const page=async(width=1440,height=width===320?480:width===390?640:900)=>{
     const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500})
     await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
     const pg=await context.newPage()
     pg.setDefaultTimeout(3500)
     pg.on('pageerror',x=>console.error('pageerror',String(x)))
     return pg
   }
   await test({browser,page,url})
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
