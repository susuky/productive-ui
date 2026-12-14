const {chromium}=require('playwright')
const http=require('node:http'), fs=require('node:fs'), path=require('node:path')
module.exports=async fn=>{
 const server=http.createServer((req,res)=>{
   const name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\/workshop\//,'')||'index.html'
   const type={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.csv':'text/csv','.svg':'image/svg+xml'}
   fs.readFile(path.join('site',name),(err,body)=>{ res.writeHead(err?404:200,{'content-type':(type[path.extname(name)]||'text/plain')+';charset=utf-8'});res.end(body) })
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port
 let browser
 try{
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 const create=async(w=320,h=480)=>{
   const ctx=await browser.newContext({viewport:{width:w,height:h},locale:'en-US',deviceScaleFactor:1,isMobile:w<600,hasTouch:w<600,serviceWorkers:'block'})
   await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
   const page=await ctx.newPage()
   page.on('pageerror',e=>{console.error('PAGE_ERROR',e.message);process.exitCode=1})
   return page
 }
 await fn(create,origin+'/workshop/')
 }finally{if(browser)await browser.close(); server.closeAllConnections(); server.close()}
}
