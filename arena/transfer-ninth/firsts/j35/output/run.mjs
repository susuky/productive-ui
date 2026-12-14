import { chromium } from 'playwright'
import {createServer} from 'node:http'
import path from 'node:path'
import fs from 'node:fs/promises'
export const desk='gallery-desk/current-v1',sizes=[[1440,900],[390,640],[320,480]]
export async function run(check,folder='site') {
 const server=createServer(async(req,res)=>{
  const rel=decodeURIComponent(req.url.split('?')[0]).slice('/museum/'.length)
  const file=path.resolve(folder,rel.endsWith('/')||!rel?rel+'index.html':rel)
  if(!req.url.startsWith('/museum/')||!file.startsWith(path.resolve(folder)+'/'))return res.writeHead(404).end()
  try{
   const data=await fs.readFile(file)
   res.writeHead(200,{'content-type':({'.css':'text/css','.json':'application/json','.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml'})[path.extname(file)]+';charset=utf-8'});res.end(data)
  }catch{res.writeHead(404).end()}
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try{
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
  const url='http://127.0.0.1:'+server.address().port+'/museum/'
  async function open([width,height]=sizes[0]){
   const context=await browser.newContext({viewport:{width,height},locale:'en-US',hasTouch:width<600,isMobile:width<600,deviceScaleFactor:1,serviceWorkers:'block'})
   await context.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
   const page=await context.newPage()
   page.setDefaultTimeout(3000)
   page.on('pageerror',err=>console.error('PAGE ERROR',err))
   await page.goto(url)
   console.log('viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]))
   return page
  }
  await check(open,url)
 }finally{await browser?.close();server.close()}
}
export async function download(page,id,saveAs) {
 const [file]=await Promise.all([page.waitForEvent('download'),page.click(id)])
 await file.saveAs('output/'+saveAs)
 return JSON.parse(await fs.readFile('output/'+saveAs))
}
