const {chromium} = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const http = require('node:http')
async function run(test, folder='site') {
  const root=path.resolve(folder)
  const server=http.createServer((req,res)=>{
    const file=path.resolve(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname.replace(/^\/example\/reports\//,''))||'index.html')
    if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':({html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',woff2:'font/woff2'})[file.split('.').pop()]||'text/plain'})
    fs.createReadStream(file).pipe(res)
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const url='http://127.0.0.1:'+server.address().port+'/example/reports/index.html'
  let browser
  try{
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
    async function page(width=1280,height=760,touch=false,ctx) {
      const c=ctx||await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,acceptDownloads:true})
      const p=await c.newPage()
      p.setDefaultTimeout(4000)
      await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():(console.log('offline',r.request().url()),r.abort()))
      p.on('pageerror',err=>console.log('pageerror',err.message))
      p.on('dialog',d=>d.accept())
      await p.goto(url)
      await p.evaluate(()=>document.fonts.ready)
      return p
    }
    await test({page,url,assert,fs,browser})
  } catch(err){ console.error(err); process.exitCode=1 }
  finally{await browser?.close();server.close()}
}
async function file(p,selector,file,method='click'){
  const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.locator(selector)[method]()])
  await fc.setFiles(file)
}
async function download(p,selector,name,method='click'){
  const [dl]=await Promise.all([p.waitForEvent('download'),p.locator(selector)[method]()])
  await dl.saveAs(name)
  console.log(name,dl.suggestedFilename())
  return fs.readFileSync(name,'utf8')
}
module.exports={run,file,download}
