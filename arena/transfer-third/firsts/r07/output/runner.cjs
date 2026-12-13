const {chromium} = require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const http = require('node:http')
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'}
module.exports = async function run(inspect) {
  const server=http.createServer((req,res)=>{
    const parts=req.url.split('?')[0].slice(1).split('/')
    if(parts[0]!=='hotel'||!['site','input','output'].includes(parts[1])||parts.includes('..'))return res.writeHead(404).end()
    const file=parts.slice(1).join('/').replace(/\/$/,'/index.html')
    fs.readFile(file,(err,data)=>err ? res.writeHead(404).end() : res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'}).end(data))
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  let browser
  try {
    browser = await chromium.launch({headless:true,args:['--disable-gpu']})
    const create=async (width=320,height=568)=> {
      const context=await browser.newContext({viewport:{width,height},acceptDownloads:true,hasTouch:true,locale:'zh-TW'})
      const page=await context.newPage()
      page.setDefaultTimeout(3000)
      page.on('pageerror',e=>console.error('pageerror',e))
      return page
    }
    await inspect({create,browser,base:'http://127.0.0.1:'+server.address().port+'/hotel/'})
  } finally { await browser?.close();server.close() }
}
