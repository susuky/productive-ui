import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname} from 'node:path'
export const key = 'room-ledger/v1'
export const example = JSON.parse(await readFile('input/samples/evening-shift.json','utf8'))
export const shot = (p,name)=>p.screenshot({path:'output/'+name+'.png'})
export const state = p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
export async function run(fn){
const srv=createServer(async(req,res)=>{
 const name=req.url.replace(/^\/hotel\/desk\//,'').split('?')[0]
 const mime={'.html':'text/html; charset=UTF-8','.js':'text/javascript; charset=UTF-8','.css':'text/css; charset=UTF-8','.json':'application/json','.svg':'image/svg+xml'}
 try{
  if(!/^(site|input|output)\/[\w\-/.]*$/.test(name)||name.includes('..')) throw Error()
  const path=name.endsWith('/')?name+'index.html':name
  const body=await readFile(path)
  res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'})
  res.end(body)
 }catch{res.writeHead(404).end()}
})
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+srv.address().port+'/hotel/desk/'
let browser
try{
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
 const make=async(width=320,height=568,dir='site/')=>{
  const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:width<700,isMobile:width<700,locale:'zh-TW',acceptDownloads:true})
  const p=await c.newPage()
  p.setDefaultTimeout(3500)
  p.on('pageerror',e=>console.log('pageerror',e.message))
  await p.goto(base+dir)
  return p
 }
 await fn({make,base,browser})
}finally{
 await browser?.close()
 await new Promise(r=>srv.close(r))
}}
