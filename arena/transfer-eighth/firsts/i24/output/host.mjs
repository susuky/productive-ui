import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {once} from 'node:events'
export async function run(check){
 const server=createServer(async(req,res)=>{
  const ref=new URL(req.url,'http://localhost')
  const file=decodeURIComponent(ref.pathname)
  if (!/^\/(site|input\/product)\//.test(file)||file.includes('..')) return res.writeHead(403).end()
  try{
   let name=file.endsWith('/')?file+'index.html':file
   const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'}
   const body=await readFile('.'+name)
   res.writeHead(200,{'content-type':mime[path.extname(name)]||'application/octet-stream'}).end(body)
  }catch(e){res.writeHead(404).end()}
 }).listen(0,'127.0.0.1')
 await once(server,'listening')
 let browser
 const outside=[]
 const origin='http://127.0.0.1:'+server.address().port
 try{
 browser=await chromium.launch({args:['--disable-gpu']})
 async function open(width=1440,where='site/',settings={}){
  const touch=width<600, height=({320:480,390:640,1440:900})[width]
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:touch,hasTouch:touch,...settings})
  await context.route('**/*',r=>{if(new URL(r.request().url()).origin===origin)return r.continue();outside.push(r.request().url());return r.abort()})
  const page=await context.newPage()
  page.setDefaultTimeout(4500)
  page.on('pageerror',e=>console.log('PAGE ERROR',e.message))
  await page.goto(origin+'/'+where)
  if(!where.includes('test/'))await page.waitForSelector('#db-name.ready',{state:'attached'})
  const css=await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.language])
  console.log('Viewport',css,where)
  return page
 }
 await check({open,origin,browser})
 }finally{await browser?.close();server.close();console.log('Outside requests (blocked)',outside)}
}
