const { chromium } = require('playwright')
const path = require('node:path')
const fs = require('node:fs')
const http = require('node:http')
const { once } = require('node:events')
const assert = require('node:assert/strict')
const root=path.resolve('site')
const server=http.createServer((request,response)=>{
  let url = new URL(request.url,'http://localhost').pathname
  if(url.endsWith('/'))url+='index.html'
  const file=path.join(root,url)
  if (!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()) {response.writeHead(404).end();return}
  response.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.woff2':'font/woff2','.json':'application/json','.csv':'text/csv','.png':'image/png'})[path.extname(file)]||'text/plain')
  fs.createReadStream(file).pipe(response)
})
async function run(test){
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port+'/productive-ui/apps/mend/'
  const browser=await chromium.launch({headless:true})
  const errors=[]
  const newPage=async(width,locale='en-GB',height=width<800?844:960,javaScriptEnabled=true)=>{
    const page=await browser.newPage({viewport:{width,height},isMobile:width<800,hasTouch:width<800,locale,javaScriptEnabled})
    page.setDefaultTimeout(4200)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    return page
  }
  try{await test({base,browser,newPage,assert,errors,fs});assert.deepEqual(errors,[])}
  finally{await browser.close();server.close()}
}
module.exports=run
