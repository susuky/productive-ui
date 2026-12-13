const { chromium } = require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.dirname(__dirname)
const sample = path.join(root, 'input/samples/evening-shift.json')
const shift = JSON.parse(fs.readFileSync(sample))
const server = http.createServer((req,res) => {
  const parts = req.url.split('/')
  const folder = parts[3] === 'old' ? 'input' : 'site'
  const file = parts[4] || 'index.html'
  const mime = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript; charset=utf-8','.svg':'image/svg+xml'}
  fs.readFile(path.join(root,folder,file),(err,content)=>{
    res.writeHead(err ? 404 : 200,{'Content-Type':mime[path.extname(file)] || 'text/plain'})
    res.end(content)
  })
})
async function run(test) {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  let browser
  const errors = []
  const url = 'http://127.0.0.1:' + server.address().port + '/nested/stay/'
  try {
    browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu','--no-sandbox']})
    async function open(width,height,version='new') {
      const page = await browser.newPage({viewport:{width,height},isMobile:width<840,hasTouch:width<840,acceptDownloads:true})
      page.setDefaultTimeout(4000)
      page.on('pageerror', err => errors.push(err.message))
      page.on('request',req => { if(!req.url().startsWith(url) && !req.url().startsWith('file://' + root + '/site/') && !req.url().startsWith('blob:')) errors.push(req.url()) })
      await page.goto(url + version + '/')
      return page
    }
    await test({open,url,shift,sample,fs,assert})
    assert.deepEqual(errors,[])
    console.log('No page errors or external requests.')
  } finally {
    if(browser) await browser.close()
    server.close()
    console.log('Browser and server closed.',new Date().toISOString())
  }
}
run(require('./'+process.argv[2])).catch(error=>{console.error(error);process.exitCode=1})

