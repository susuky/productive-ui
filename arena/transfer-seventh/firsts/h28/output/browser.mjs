import http from 'node:http'
import fs from 'node:fs/promises'
import {chromium} from 'playwright'
const pages = {'index.html':'text/html','app.js':'text/javascript','ledger.js':'text/javascript','ledger.css':'text/css','ledger.json':'application/json'}
const server = http.createServer(async (req,res) => {
  const name = req.url.split('?')[0].split('/').at(-1) || 'index.html'
  if(!pages[name])return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':pages[name]+'; charset=utf-8'})
  res.end(await fs.readFile('site/'+name))
})
export async function run(test){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try {
  browser = await chromium.launch({headless:true})
  const origin='http://127.0.0.1:'+server.address().port
  async function launch(width=1440,height=900) {
    const ctx = await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500})
    const page=await ctx.newPage()
    const errors=[]
    page.errors=errors
    page.setDefaultTimeout(4000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
    await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():(errors.push(r.request().url()),r.abort()))
    await page.goto(origin+'/nested/matching/')
    await page.waitForSelector('#receipts .record')
    console.log('viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.maxTouchPoints]))
    return page
  }
  await test(launch)
 } finally {
  await browser?.close()
  server.close()
 }
}
