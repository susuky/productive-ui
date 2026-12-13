const { chromium } = require('playwright')
const { createServer } = require('node:http')
const { readFile } = require('node:fs/promises')
const { extname } = require('node:path')
const mime = {'.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.js': 'text/javascript', '.json': 'application/json'}
module.exports = async run => {
  const server = createServer(async (req,res) => {
    const path = req.url.slice('/hotel/desk/'.length)
    if (!/^(site|input)\/[a-z-]+\.(html|css|js|svg)$/.test(path)) return res.writeHead(404).end()
    try {
      const body = await readFile(path)
      res.writeHead(200,{'Content-Type':mime[extname(path)]+';charset=utf-8'}).end(body)
    } catch { res.writeHead(404).end() }
  })
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  const url = 'http://127.0.0.1:'+server.address().port+'/hotel/desk/'
  let browser
  try {
    browser = await chromium.launch({headless:true, ...(process.env.CHROME ? {executablePath:'/usr/bin/google-chrome'} : {}), args:['--disable-gpu']})
    await run(browser, url)
  } finally {
    if (browser) await browser.close()
    await new Promise(resolve => server.close(resolve))
  }
}
