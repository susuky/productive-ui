const { chromium } = require('playwright')
const { readFile } = require('node:fs/promises')
const http = require('node:http')
const path = require('node:path')
module.exports = async function run (test) {
  const root = path.resolve('app/dist/editor')
  const server = http.createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname
    const file = path.join(root, decodeURIComponent(pathname))
    if (!file.startsWith(root + '/')) return res.writeHead(403).end()
    try {
      const body = await readFile(file)
      const mime = {'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'}
      res.setHeader('Content-Type', mime[path.extname(file)]||'application/octet-stream')
      res.end(body)
    } catch { res.writeHead(404).end() }
  })
  await new Promise(resolve=>server.listen(0, '127.0.0.1', resolve))
  const url='http://127.0.0.1:'+server.address().port+'/index.html'
  let browser
  try {
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
    async function open (width,height) {
      const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,isMobile:width<600,locale:'en-US',acceptDownloads:true})
      page.on('pageerror',e=>console.log('PAGE ERROR:',e.message))
      page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE:',m.text().slice(0,150))})
      await page.addInitScript(()=>{ delete window.showSaveFilePicker; delete window.showOpenFilePicker })
      page.setDefaultTimeout(3500)
      await page.goto(url)
      await page.locator('#palette').waitFor()
      await page.waitForTimeout(400)
      return page
    }
    await test(open)
  } finally {
    if(browser)await browser.close()
    server.close()
  }
}
