const { chromium } = require('playwright')
const { createServer } = require('node:http')
const { readFile } = require('node:fs/promises')
const assert = require('node:assert/strict')
module.exports = async function run(test) {
  const server = createServer(async (req, res) => {
    const file = req.url.replace('/test/log/', '')
    if (!['index.html','log.js','log.css'].includes(file)) return res.writeHead(404).end()
    const type = { html:'text/html', js:'text/javascript', css:'text/css' }[file.split('.').pop()]
    res.writeHead(200, { 'Content-Type': type+';charset=utf-8' })
    res.end(await readFile('site/'+file))
  })
  let browser
  const errors = []
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
    const url = 'http://127.0.0.1:'+server.address().port+'/test/log/index.html'
    browser = await chromium.launch({
      executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
      args:['--disable-gpu']
    })
    const open = async (width, height=880, mobile=width<500) => {
      const p = await browser.newPage({ viewport:{width,height}, hasTouch:mobile, isMobile:mobile, timezoneId:'America/New_York' })
      p.setDefaultTimeout(3200)
      p.on('pageerror', error=>errors.push(String(error)))
      p.on('request', request => {
        if (!request.url().startsWith(url.split('/test/')[0]) && !request.url().startsWith('blob:')) errors.push(request.url())
      })
      await p.goto(url)
      return p
    }
    await test(open,assert)
    assert.deepEqual(errors,[])
  } catch(e) {
    console.log(e, errors)
    process.exitCode = 1
  } finally {
    await browser?.close()
    server.closeAllConnections()
    server.close()
  }
}
