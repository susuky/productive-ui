const {chromium}=require('playwright')
const http=require('http'), path=require('path'), fs=require('fs')
async function run(test){
 const server = http.createServer((req,res)=>{
    let route=req.url.split('?')[0].replace(/^\/hotel\//,'')
    if(route.endsWith('/')) route+='index.html'
    if (!/^(input|site|output)\/[a-zA-Z0-9_-]+\.(html|css|js|svg|json)$/.test(route)||!fs.existsSync(route)) {res.writeHead(404);res.end();return}
    res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'application/javascript','svg':'image/svg+xml','json':'application/json'})[route.split('.').pop()]+'; charset=utf-8')
    res.end(fs.readFileSync(route))
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+'/hotel/'
 let browser
 try{
  browser=await chromium.launch({args:['--disable-gpu']})
  const pageAt=async(width,height,subpath='site/',mobile=width<600)=>{
   const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'zh-TW'})
   p.setDefaultTimeout(3500)
   p.on('pageerror',e=>console.error('Page error',e))
   await p.goto(url+subpath)
   return p
  }
  await test({browser,url,pageAt,fs})
 } finally {await browser?.close();server.close()}
}
module.exports=fn=>run(fn).catch(e=>{console.error(e);process.exitCode=1})
