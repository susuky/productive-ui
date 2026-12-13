import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { extname } from 'node:path'
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json'}
export async function run(fn,root='site') {
  const srv=createServer(async(req,res)=>{
    try{
      let url=new URL(req.url,'http://localhost').pathname
      if (!url.startsWith('/example/nested/')) throw Error('unknown path')
      const file=root+'/'+(url.slice('/example/nested/'.length)||'index.html')
      res.setHeader('Content-Type',types[extname(file)]||'text/plain')
      res.end(await readFile(file))
    }catch{res.writeHead(404);res.end()}
  })
  await new Promise(done=>srv.listen(0,'127.0.0.1',done))
  let browser
  try {
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']})
    const url='http://127.0.0.1:'+srv.address().port+'/example/nested/'
    async function open(width,height,touch=false) {
      const context=await browser.newContext({viewport:{width,height},locale:'zh-TW',hasTouch:touch,isMobile:touch,acceptDownloads:true})
      const page=await context.newPage()
      page.setDefaultTimeout(3500)
      page.on('pageerror',err=>console.error('page error',err))
      page.on('request',req=>{if(!req.url().startsWith(url) && !req.url().startsWith('blob:')&&!req.url().startsWith('data:'))console.log('external',req.url())})
      await page.goto(url)
      return page
    }
    await fn(open)
  } finally {await browser?.close();srv.close()}
}
