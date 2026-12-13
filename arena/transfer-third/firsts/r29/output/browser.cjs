const {chromium} = require('playwright')
const {createServer} = require('node:http')
const {readFile} = require('node:fs/promises')
const {extname} = require('node:path')
module.exports = async function check(run) {
  const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu','--use-mock-keychain','--password-store=basic','--no-sandbox']})
  const server=createServer(async(req,res)=>{
    try{
      let url=req.url.split('?')[0].replace(/^\/nest\/shift\//,'')
      if(!/^(input|site)\/[\w.\/-]*$/.test(url)||url.includes('..')) throw Error()
      if(url.endsWith('/')) url+='index.html'
      const contents=await readFile(url)
      res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json'})[extname(url)]||'text/plain'})
      res.end(contents)
    } catch { res.writeHead(404); res.end() }
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  try {await run(browser,'http://127.0.0.1:'+server.address().port+'/nest/shift/')} finally { await browser.close(); server.closeAllConnections(); server.close() }
}
