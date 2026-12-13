const {chromium} = require('playwright')
const fs = require('fs'), http=require('http'), path=require('path')
const launch={executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']}
const start=async (fn,port=0)=>{
 const server=http.createServer((req,res)=>{
 let fname=req.url.split('?')[0].split('/').pop()||'index.html'
 if(!/^[\w.\-]+$/.test(fname)||!fs.existsSync('site/'+fname)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':({html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',webmanifest:'application/manifest+json'})[fname.split('.').pop()]||'application/octet-stream'})
 res.end(fs.readFileSync('site/'+fname))
 })
 await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve))
 const browser=await chromium.launch(launch)
 try { await fn(browser,'http://127.0.0.1:'+server.address().port+'/work/desk/',server) } finally {await browser.close();server.close()}
}
module.exports={start,launch,fs,chromium,path}
