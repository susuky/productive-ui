const { chromium } = require('playwright')
const http = require('node:http')
const fs = require('node:fs')
const server = http.createServer((req,res) => {
  const file = req.url === '/' ? '/index.html' : req.url
  const types = {html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',json:'application/json'}
  if (!/^\/[a-z]+\.[a-z]+$/.test(file) || !fs.existsSync('./'+file)) return res.writeHead(404).end()
  res.setHeader('Content-Type',types[file.split('.')[1]]+'; charset=utf-8')
  fs.createReadStream('./'+file).pipe(res)
})
async function run(check) {
  server.listen(0,'127.0.0.1')
  await require('node:events').once(server,'listening')
  let browser
  try {
    browser = await chromium.launch({channel:'chrome', headless:true})
    console.log('Chrome',browser.version())
    for(const [width,height] of [[1440,900],[390,640],[320,480]]) {
      const context = await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600})
      const page = await context.newPage()
      page.setDefaultTimeout(3000)
      page.on('pageerror',e=>console.log(String(e)))
      await page.goto('http://127.0.0.1:'+server.address().port)
      await page.locator('#targets li').first().waitFor()
      await check(page, width, browser)
      await context.close()
    }
  } finally {
    await browser?.close()
    server.close()
  }
}
module.exports = run
if (require.main === module) run(async(page,w)=>{
  await page.screenshot({path:'initial'+w+'.png'})
  await page.locator('.target').nth(4).click()
  await page.screenshot({path:'detail'+w+'.png'})
})
