import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
export async function run(test) {
 const server = createServer(async(req,res)=>{
   const file = new URL(req.url, 'http://localhost').pathname.slice(1).replace(/\/$/,'/index.html') || 'index.html'
   try {
    const data=await readFile(resolve('site',file))
    res.setHeader('content-type',({'html':'text/html','css':'text/css','js':'application/javascript','json':'application/json'})[file.split('.').pop()]+'; charset=utf-8')
    res.end(data)
   } catch {res.writeHead(404);res.end()}
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const origin='http://127.0.0.1:'+server.address().port
 let browser
 try {
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
  const open = async (width=1440,height=900)=>{
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,locale:'en-US',serviceWorkers:'block',baseURL:origin})
    await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
    const page=await context.newPage()
    page.on('pageerror',e=>console.log('PAGE ERROR',String(e)))
    page.setDefaultTimeout(2800)
    await page.goto('/')
    await page.locator('#project').waitFor({state:'visible'})
    console.log('viewport',await page.evaluate(()=>[innerWidth,innerHeight]),'browser',browser.version())
    return page
  }
  await test(open)
 } finally { await browser?.close();server.close() }
}
export async function download(page,id,target) {
 const promise=page.waitForEvent('download')
 await page.click(id)
 const d=await promise
 console.log('download',d.suggestedFilename())
 await d.saveAs('output/'+target)
 return JSON.parse(await readFile('output/'+target,'utf8'))
}
