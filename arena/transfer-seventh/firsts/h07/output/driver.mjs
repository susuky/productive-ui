import {createServer} from 'node:http'
import {readFile, writeFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {once} from 'node:events'
import assert from 'node:assert/strict'
export const root=new URL('../site/',import.meta.url)
const mime={'html':'text/html','js':'application/javascript','css':'text/css','json':'application/json'}
const server=createServer(async(req,res)=>{
  try {
    const path=req.url.split('/').at(-1)||'index.html'
    if(!['index.html','app.js','style.css','ledger.json'].includes(path)) throw Error('Missing')
    const data=await readFile(new URL(path,root))
    res.writeHead(200,{'Content-Type':mime[path.split('.').at(-1)]+';charset=utf-8'})
    res.end(data)
  } catch {res.writeHead(404);res.end()}
})
export const report={pages:[],errors:[],external:[]}
export async function run(app) {
  server.listen(0,'127.0.0.1'); await once(server,'listening')
  const origin='http://127.0.0.1:'+server.address().port
  let browser
  try {
    browser=await chromium.launch({args:['--disable-gpu']})
    async function start(width) {
      const height=({1440:900,390:640,320:480})[width]
      const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<800,hasTouch:width<800,locale:'en-US',acceptDownloads:true})
      const page=await context.newPage()
      await page.route('**/*',route=>{
        if(!route.request().url().startsWith(origin+'/')){report.external.push(route.request().url());return route.abort()}
        return route.continue()
      })
      page.setDefaultTimeout(4000)
      page.on('pageerror',e=>{console.error(e.message);report.errors.push(e.message)})
      await page.goto(origin+'/nested/edition/site/')
      await page.waitForSelector('#receiptList .row')
      const viewport=await page.evaluate(()=>({width:innerWidth,height:innerHeight,maxTouchPoints:navigator.maxTouchPoints,dpr:devicePixelRatio,scroll:document.documentElement.scrollWidth}))
      report.pages.push(viewport)
      console.log(viewport)
      assert.equal(viewport.width,width)
      return page
    }
    await app(start)
  } finally {
    if(browser) await browser.close()
    server.close()
    console.log('Exceptions',report.errors,'External',report.external)
  }
}
export async function shot(page,name) {
  await page.screenshot({path:'output/'+name+'.png'})
}
export async function tap(page,selector) {
  const el=page.locator(selector)
  await el.tap({timeout:2200})
}
export function row(id){return '[data-key="'+id+'"]'}
export async function choose(page,id){await tap(page,row(id))}
export async function input(page,id,v) {
  await tap(page,'#'+id)
  await page.keyboard.press('Control+a')
  await page.keyboard.insertText(v)
}
export {assert,writeFile}

