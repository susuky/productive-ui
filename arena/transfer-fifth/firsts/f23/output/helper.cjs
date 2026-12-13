const fs = require('node:fs')
const http = require('node:http')
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const errors = []
async function check(run) {
  const server = http.createServer((req,res) => {
    const path = req.url.split('/').at(-1) || 'index.html'
    const mime = {'log.js':'text/javascript','log.css':'text/css','index.html':'text/html'}[path]
    if (!mime) { res.writeHead(404); res.end(); return }
    res.writeHead(200, {'Content-Type':mime + ';charset=utf-8'})
    res.end(fs.readFileSync('site/' + path))
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  let browser
  try {
    browser = await chromium.launch({
      executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
      args:['--no-sandbox','--disable-gpu'],headless:true
    })
    async function pageFor(width,height=850) {
      const page = await browser.newPage({viewport:{width,height},isMobile:width<=500,hasTouch:width<=500,timezoneId:'America/New_York'})
      page.setDefaultTimeout(2500)
      page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
      page.on('request',req=>assert(req.url().startsWith('http://127.0.0.1:') || req.url().startsWith('blob:')))
      await page.goto('http://127.0.0.1:'+server.address().port+'/nested/static/log/index.html')
      return page
    }
    await run(pageFor)
    assert.deepEqual(errors,[])
  } finally {
    if (browser) await browser.close()
    server.close()
  }
}
const grab = async(page, name) => {
  await page.screenshot({path:'output/'+name+'.png',fullPage:true})
  const info = await page.evaluate(()=>({
    width:innerWidth,
    scrollWidth:document.documentElement.scrollWidth,
    overflow:[...document.querySelectorAll('body *')].filter(e=>e.offsetWidth && e.clientWidth>0 && e.scrollWidth>e.clientWidth+1 && !['bar ','bar High','bar Drop','bar Low','bar Flat'].includes(e.className)).map(e=>[e.tagName, e.id || e.className, e.scrollWidth-e.clientWidth]).slice(0,10)
  }))
  console.log(name, JSON.stringify(info))
}
module.exports = { check, grab, assert, fs }

