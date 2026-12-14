import {createServer} from 'node:http'
import fs from 'node:fs'
import {resolve, extname} from 'node:path'
import {chromium} from 'playwright'
export const query = "SELECT person_id, name, email, status, paid_twd, note\nFROM people JOIN bookings USING(person_id)\nWHERE workshop_id = 11\nORDER BY booking_id;"
export async function serve(dir,callback) {
 const server=createServer((req,res)=>{
  const name=new URL(req.url,"http://localhost").pathname.replace(/^\/app\//,'/').replace(/\/$/,'/index.html')
  const root=typeof dir==='function' ? dir() : dir
  const path=resolve(root,'.'+name)
  if(!path.startsWith(resolve(root)+'/')||!fs.existsSync(path))return res.writeHead(404).end()
  res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.html':'text/html','.svg':'image/svg+xml','.png':'image/png'})[extname(path)]||'application/octet-stream')
  fs.createReadStream(path).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let browser
 try{
  browser=await chromium.launch({args:['--disable-gpu']})
  const url='http://127.0.0.1:'+server.address().port+'/'
  await callback(async(width,route='app/')=>{
   const context=await browser.newContext({viewport:{width,height:({320:480,390:640,1440:900})[width]},isMobile:width<751,hasTouch:width<751,deviceScaleFactor:1,locale:'en-US'})
   const p=await context.newPage()
   p.setDefaultTimeout(3200)
   p.on('pageerror',e=>console.error('error',e.message))
   p.act=selector=>width===1440?p.click(selector):p.tap(selector)
   p.shot=async name=>{await p.waitForTimeout(135);await p.screenshot({path:'output/'+name+'-'+width+'.png'})}
   p.gotoPage=async path=>{await p.goto(url+path);await p.waitForSelector('#db-name.ready')}
   await p.gotoPage(route)
   return p
  },url)
 } finally {await browser?.close();server.close()}
}
export async function prepare(p){
 await p.act('#save-query')
 await p.fill('#query-name','Bookings · woodcut')
 await p.fill('#query-note','Check both Alex Lin reservations against the original roster before sending confirmations.')
 await p.act('#submit-query')
 await p.fill('#editor',query)
 await p.act('#execute')
}
