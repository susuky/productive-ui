const fs=require('node:fs'), http=require('node:http'), {chromium}=require('playwright');
const root='/example/energy/';
module.exports=async function run(callback) {
 const server=http.createServer((req,res)=>{
  const file=req.url.slice(root.length)||'index.html'
  if(!req.url.startsWith(root)||!['index.html','log.css','log.js'].includes(file)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'index.html':'text/html','log.css':'text/css','log.js':'application/javascript'})[file]+';charset=utf-8')
  res.end(fs.readFileSync('site/'+file))
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+server.address().port+root
 const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']});
 const errors=[]
 const launch=async (width=1152,height=770,touch=false,opts={})=>{
   const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,...opts});
   const page=await context.newPage()
   page.setDefaultTimeout(4000)
   page.on('pageerror',err=>{console.error('pageerror',err); errors.push(err.message)})
   await page.goto(url)
   return page
 }
 try {await callback(launch,url,browser); if(errors.length) throw Error(errors.join(';'))} finally {await browser.close();server.close()}
}
