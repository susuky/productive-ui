const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path')
module.exports=async function test(fn) {
 const server=http.createServer((req,res)=>{
  let f=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'')
  if(f.endsWith('/')) f+='index.html'
  if(!/^(?:input\/product|site)\//.test(f)||f.includes('..')||!fs.existsSync(f)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.sql':'text/plain;charset=utf-8'})[path.extname(f)]||'application/octet-stream')
  fs.createReadStream(f).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const origin='http://127.0.0.1:'+server.address().port
 let browser
 try{
 browser=await chromium.launch({args:['--disable-gpu','--no-sandbox']})
 const newPage=async(width)=>{
  const ctx=await browser.newContext({locale:'en-US',viewport:{width,height:({1440:900,390:640,320:480})[width]},isMobile:width!==1440,hasTouch:width!==1440,deviceScaleFactor:1})
  await ctx.route('**/*',route=>{const url=route.request().url();if(url.startsWith(origin+'/')||url.startsWith('blob:'))return route.continue();console.log('BLOCKED',url);return route.abort()})
  const p=await ctx.newPage()
  p.on('pageerror',e=>console.log('pageerror',e.message))
  p.setDefaultTimeout(4000)
  return p
 }
 await fn({newPage,origin})
 }finally{await browser?.close();server.close()}
}
