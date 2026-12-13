import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { once } from 'node:events'
export const key='room-ledger/v1'
export const sample='input/samples/evening-shift.json'
export const saved=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
export async function run(test) {
  const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml'}
  const server=createServer(async(req,res)=>{
    try{
      let path = new URL(req.url,'http://localhost').pathname.replace(/^\/hotel\//,'')
      if(!/^(input|site|output)\//.test(path))throw Error()
      if(path.endsWith('/'))path+='index.html'
      const data=await readFile(path)
      res.setHeader('Content-Type',types[extname(path)])
      res.end(data)
    }catch{res.writeHead(404);res.end()}
  }).listen(0,'127.0.0.1')
  await once(server,'listening')
  let browser
  try{
    browser=await chromium.launch({headless:true,args:['--disable-gpu']})
    const url='http://127.0.0.1:'+server.address().port+'/hotel/'
    const page=async(width,height)=>{
      const phone=width<600
      const context=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,locale:'zh-TW'})
      const p=await context.newPage()
      p.setDefaultTimeout(3000)
      p.on('pageerror',err=>console.error('pageerror',err))
      return p
    }
    await test({page,browser,url})
  }finally{
    await browser?.close()
    server.close()
  }
}
