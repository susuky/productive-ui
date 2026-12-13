import { chromium } from 'playwright'
import http from 'node:http'
import fs from 'node:fs'
import assert from 'node:assert/strict'
export async function run(work, root = 'site') {
  const srv = http.createServer((req,res)=>{
    const filename = req.url.endsWith('/') ? 'index.html' : req.url.split('/').pop()
    if (!['index.html','log.css','log.js'].includes(filename)) return res.writeHead(404).end()
    res.setHeader('content-type', ({'js':'text/javascript','css':'text/css','html':'text/html'})[filename.split('.').pop()]+';charset=utf-8')
    res.end(fs.readFileSync(root+'/'+filename))
  })
  await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve))
  const address='http://127.0.0.1:'+srv.address().port+'/nested/meter-log/'
  const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
  const errors=[]
  async function start(width=1280,height=900,options={}) {
    const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<=480,...options})
    const p=await ctx.newPage()
    p.setDefaultTimeout(5000)
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(address)
    return p
  }
  try { await work(start, address,browser);assert.deepEqual(errors,[]) }
  finally { await browser.close();srv.close() }
}
export const snap=(p,name)=>p.screenshot({path:'output/'+name+'.png'})
export const read=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('meter-log-v1')))
