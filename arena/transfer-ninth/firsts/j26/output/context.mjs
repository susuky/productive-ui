import { chromium } from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const MIME={css:'text/css',html:'text/html',js:'application/javascript',json:'application/json'}
export async function withSite(callback){
 const server=createServer(async(req,res)=>{
  try {
    const path=new URL(req.url,'http://127.0.0.1/').pathname
    if(!path.startsWith('/gallery/')){res.writeHead(path==='/favicon.ico'?204:404);return res.end()}
    const file='site/'+path.slice(9)+(path.endsWith('/')?'index.html':'')
    const body=await readFile(file)
    res.writeHead(200,{'content-type':MIME[file.split('.').at(-1)]+'; charset=utf-8'})
    res.end(body)
  } catch {res.writeHead(404);res.end()}
 })
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 let browser
 try {
  const origin='http://127.0.0.1:'+server.address().port
  const url=origin+'/gallery/'
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
  const pageFor=async(width=1440,height=900)=>{
   const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500,serviceWorkers:'block'})
   await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort())
   const page=await context.newPage()
   page.setDefaultTimeout(3500)
   page.on('pageerror',e=>console.log('pageerror',e))
   await page.goto(url);await page.waitForSelector('#rows li')
   console.log('viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]))
   return page
  }
  await callback({pageFor,url})
 } finally {
  await browser?.close()
  server.close()
 }
}
export async function download(p,id,label) {
 const [data]=await Promise.all([p.waitForEvent('download'),p.click(id)])
 const path='output/'+label+'-'+data.suggestedFilename()
 await data.saveAs(path)
 return {path,content:JSON.parse(await readFile(path,'utf-8'))}
}
export const current=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('gallery-desk/current-v1')))
