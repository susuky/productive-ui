const fs = require('node:fs')
const http = require('node:http')
const { chromium } = require('playwright')

module.exports = async function run(callback) {
  const server = http.createServer((req, res) => {
    const [, base, file] = req.url.match(/^\/(check\/day2|original)\/([a-zA-Z0-9.\-]*)$/) || []
    const target = (base === 'original' ? 'input/app/' : 'site/') + (file || 'index.html')
    const types = {html:'text/html', css:'text/css', js:'text/javascript', svg:'image/svg+xml', json:'application/json'}
    if (base && fs.existsSync(target)) {
      res.writeHead(200, {'Content-Type':types[target.split('.').pop()] + '; charset=utf-8'})
      return res.end(fs.readFileSync(target))
    }
    res.writeHead(404)
    res.end()
  })
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  let browser
  const errors = []
  try {
    browser = await chromium.launch({headless:true})
    const origin = 'http://127.0.0.1:' + server.address().port
    async function page(width, height, mobile = width < 850) {
      const p = await browser.newPage({viewport:{width,height}, isMobile:mobile, hasTouch:mobile, locale:'zh-TW', acceptDownloads:true})
      p.setDefaultTimeout(4000)
      p.on('pageerror', e => errors.push(e.message))
      p.on('console', msg => { if (msg.type()==='error') errors.push(msg.text()) })
      p.on('request', req => { if (/^https?:/.test(req.url()) && !req.url().startsWith(origin + '/')) errors.push(req.url()) })
      return p
    }
    await callback({page, browser, url:origin + '/check/day2/', original:origin + '/original/',errors})
    if (errors.length) throw Error(errors.join('\n'))
  } finally {
    if (browser) await browser.close()
    await new Promise(resolve => server.close(resolve))
  }
}
