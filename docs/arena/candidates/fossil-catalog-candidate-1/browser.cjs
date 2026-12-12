const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
module.exports = async run => {
  const server = http.createServer((req, res) => {
    const file = req.url === '/' ? 'index.html' : path.basename(req.url)
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end()
    res.setHeader('Content-Type', {'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.svg':'image/svg+xml'}[path.extname(file)] || 'text/plain')
    res.end(fs.readFileSync(file))
  })
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  let browser
  try {
    browser = await chromium.launch({channel:"chrome", headless:true})
    console.log('Chrome',browser.version())
    await run(browser,'http://127.0.0.1:'+server.address().port)
  } finally {
    await browser?.close()
    server.close()
  }
}
