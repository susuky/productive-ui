const {chromium}=require('playwright')
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve('site')
const serve=http.createServer((req,res)=>{
  const file=path.resolve(root,decodeURIComponent(req.url.split('?')[0]).replace(/^\/book\/mobile\//,'')||'index.html')
  if (!file.startsWith(root+'/')||!fs.existsSync(file)) return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':({'html':'text/html','js':'text/javascript','css':'text/css','svg':'image/svg+xml'})[file.split('.').pop()]||'text/plain'})
  fs.createReadStream(file).pipe(res)
})
module.exports=async function(run){
await new Promise(ok=>serve.listen(0,'127.0.0.1',ok))
let browser
try{
browser=await chromium.launch({headless:true})
const url='http://127.0.0.1:'+serve.address().port+'/book/mobile/'
const errors=[]
async function open(width,height,mobile=false){
 const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1})
 p.on('pageerror',e=>{console.error(e.message,e.stack);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}})
 p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))errors.push('network '+r.url())})
 p.setDefaultTimeout(3200)
 await p.goto(url)
 return p
}
await run(open,errors)
if(errors.length)throw new Error('Browser errors '+errors.join(','))
}finally{if(browser)await browser.close();serve.close()}
}
