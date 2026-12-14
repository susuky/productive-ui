import { chromium } from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
export const server=createServer(async(req,res)=>{
 try{
 let file=req.url.slice(1)||'index.html'
 if(file.includes('..'))throw Error()
 const bytes=await readFile('site/'+file)
 res.writeHead(200,{'Content-Type':({'.css':'text/css','.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml'})[extname(file)]||'text/plain'});res.end(bytes)
 } catch{res.writeHead(404).end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
export const origin='http://127.0.0.1:'+server.address().port
export const browser=await chromium.launch({headless:true,args:['--disable-gpu'],executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'})
export async function page(width=320,height=480,load=true){
 const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<650,hasTouch:width<650,serviceWorkers:'block'})
 const p=await context.newPage()
 p.setDefaultTimeout(3000)
 
 await p.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())
 p.on('pageerror',e=>console.log('PAGEERROR',e.message,e.stack))
 if(load){await p.goto(origin);await p.waitForSelector('#planName:not(:empty)'); console.log('Actual viewport',await p.evaluate(()=>[innerWidth,innerHeight]))}
 return p
}
export async function close(){await browser.close();server.close()}
