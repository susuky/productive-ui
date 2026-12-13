const fs = require('node:fs'), path = require('node:path'), http = require('node:http')
const { chromium } = require('playwright')
const executablePath = '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
module.exports = async function session(fn, dir='site'){
  const root=path.resolve(__dirname,'..',dir)
  const prefix='/work/notes/'
  const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png','.woff2':'font/woff2'}
  const server=http.createServer((req,res)=>{
    const requested=new URL(req.url,'http://localhost').pathname
    const file=path.resolve(root,requested.slice(prefix.length)||'index.html')
    if (!requested.startsWith(prefix)||!file.startsWith(root+'/')||!fs.existsSync(file)) return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'text/plain; charset=utf-8'})
    fs.createReadStream(file).pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const url='http://127.0.0.1:'+server.address().port+prefix
  let browser
  try {
    browser=await chromium.launch({executablePath,headless:true,args:['--disable-gpu','--use-mock-keychain','--password-store=basic']})
    const sessions=[]
    async function page(width,height,touch=false,existing){
      const ctx=existing || await browser.newContext({viewport:{width,height},acceptDownloads:true,hasTouch:touch,isMobile:touch})
      const tab=await ctx.newPage()
      tab.setDefaultTimeout(4000)
      const errors=[],external=[]
      sessions.push({errors,external})
      await tab.route('**/*',r=>{
        if (r.request().url().startsWith(url)||!r.request().url().startsWith('http')) return r.continue()
        external.push(r.request().url())
        return r.abort()
      })
      tab.on('pageerror',err=>errors.push(String(err)))
      await tab.goto(url)
      await tab.evaluate(()=>document.fonts.ready)
      return tab
    }
    async function shot(tab,name){
      await tab.screenshot({path:path.join(__dirname,name+'.png'),animations:'disabled'})
    }
    await fn({page,shot,url,sessions,browser})
    console.log(JSON.stringify(sessions))
  } finally {
    await browser?.close()
    server.close()
  }
}
