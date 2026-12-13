const { chromium } = require('playwright')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
module.exports = async function run(test) {
  const server = http.createServer((req,res) => {
    const name = req.url.replace(/^\/test\/nested\//,'')
    const file = path.resolve('site',name||'index.html')
    const type = {'.css':'text/css','.js':'text/javascript','.html':'text/html','.json':'application/json','.svg':'image/svg+xml'}[path.extname(file)]
    if(!file.startsWith(path.resolve('site')+'/') || !fs.existsSync(file) || !type) { res.writeHead(404).end();return }
    res.setHeader('Content-Type',type+'; charset=UTF-8')
    fs.createReadStream(file).pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const host = 'http://127.0.0.1:'+server.address().port
  let browser
  try {
    browser = await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu']})
    const errors=[]
    async function open(width=1366,height=830) {
      const page=await browser.newPage({viewport:{width,height},acceptDownloads:true,isMobile:width<=760,hasTouch:width<=760})
      page.setDefaultTimeout(3200)
      page.on('pageerror',e=>{console.log('PAGEERROR',e.message);errors.push(e.message)})
      page.on('console',m=>{if(m.type()==='warn'||m.type()==='warning') console.log(m.type(),m.text())})
      page.on('request',r=>{if(!r.url().startsWith(host) && !/^(blob|data):/.test(r.url()))errors.push(r.url())})
      await page.goto(host+'/test/nested/index.html')
      await page.evaluate(()=>document.fonts.ready)
      return page
    }
    async function shot(page,name) {
      await page.waitForTimeout(130)
      await page.screenshot({path:'output/'+name+'.png'})
    }
    await test({open,shot,assert})
    assert.deepEqual(errors,[])
    console.log('No page errors or external requests.')
  } finally {
    if(browser) await browser.close()
    server.close()
  }
}
