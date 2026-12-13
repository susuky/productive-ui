const fs=require('node:fs'),path=require('node:path'),http=require('node:http'), {chromium}=require('playwright')
const here=__dirname
const base=path.resolve(here,'..')
const chrome=process.env.CHROME || '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
const sample=path.join(base,'input/announcement.md')
const source=fs.readFileSync(sample,'utf8')
const snap=(page,name)=>page.screenshot({path:path.join(here,name+'.png'),animations:'disabled'})
const read=page=>page.evaluate(()=>editor.getValue())
const run=async(fn,root='site')=>{
 const folder=path.join(base,root)
 const server=http.createServer((req,res)=>{
   const file=path.resolve(folder,decodeURIComponent(req.url.split('?')[0]).replace(/^\/nested\/editor\//,'')||'index.html')
   if(!file.startsWith(folder+'/')||!fs.existsSync(file)){res.writeHead(404).end();return}
   const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2'}[path.extname(file)]||'text/plain'
   res.setHeader('Content-Type',mime)
   fs.createReadStream(file).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let browser
 try{
  const url='http://127.0.0.1:'+server.address().port+'/nested/editor/'
  browser=await chromium.launch({executablePath:chrome,args:['--disable-gpu','--no-sandbox']})
  const open=async(width=1344,height=768,touch=false,href=url)=>{
   const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,acceptDownloads:true})
   const page=await context.newPage()
   page.setDefaultTimeout(4000)
   page.on('pageerror',e=>console.error('PAGE ERROR',e.message))
   await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
   await page.goto(href)
   await page.evaluate(()=>document.fonts.ready)
   return page
  }
  await fn({open,url,browser})
 }finally{
  if(browser) await browser.close()
  server.close()
 }
}
module.exports={here,base,sample,source,snap,read,run}
