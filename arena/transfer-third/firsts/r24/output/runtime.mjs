import { createServer } from 'node:http'
import fs from 'node:fs/promises'
import { chromium } from 'playwright'
import path from 'node:path'
export async function run(directory,work) {
 const server=createServer(async (request,response)=>{
   const file=new URL(request.url,'http://localhost').pathname
   const prefix='/preview/editor/'
   if(!file.startsWith(prefix)){response.writeHead(404);response.end();return}
   const target=file.slice(prefix.length)||'index.html'
   try{
     const data=await fs.readFile(path.join(directory, target))
     response.writeHead(200,{'Content-Type':({'html':'text/html','js':'text/javascript','css':'text/css','svg':'image/svg+xml','json':'application/json'})[target.split('.').at(-1)]+';charset=utf-8'})
     response.end(data)
   } catch {response.writeHead(404);response.end()}
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try{
   browser=await chromium.launch({headless:true,args:['--disable-gpu']})
   const url='http://127.0.0.1:'+server.address().port+'/preview/editor/'
   await work(browser, url)
 } finally {
   await browser?.close()
   server.close()
 }
}
