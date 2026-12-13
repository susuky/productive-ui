import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'

export async function walk(fn) {
  const server = createServer(async(req,res)=>{
    const path = req.url.split('?')[0].replace(/^\/test\/log\//,'') || 'index.html'
    if (!['index.html','log.js','log.css'].includes(path)) return res.writeHead(404).end()
    res.setHeader('Content-Type', ({'log.js':'text/javascript','log.css':'text/css','index.html':'text/html'})[path]+';charset=utf-8')
    res.end(await readFile((process.env.BASE || 'site')+'/'+path))
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const url = 'http://127.0.0.1:'+server.address().port+'/test/log/'
  let browser
  try {
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']})
    const errors=[]
    const page=async(width=1280,height=800,options={})=>{
      const context=await browser.newContext({viewport:{width,height},hasTouch:width<700,...options})
      const p=await context.newPage()
      p.setDefaultTimeout(3500)
      p.on('pageerror',err=>errors.push(err.toString()))
      await p.goto(url)
      return p
    }
    await fn(page,url)
    if (errors.length) throw Error(JSON.stringify(errors))
  } finally {await browser?.close();server.close()}
}
