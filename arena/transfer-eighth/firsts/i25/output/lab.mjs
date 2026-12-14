import {chromium} from 'playwright'
import http from 'node:http'
import fs from 'node:fs'
export const browser=await chromium.launch()
export const server=http.createServer((req,res)=>{
 const f=req.url.replace('/preview/','site/')+(req.url==='/preview/'?'index.html':'')
 if(f.includes('..')||!f.startsWith('site/')||!fs.existsSync(f))return res.writeHead(404).end()
 res.setHeader('Content-Type',({'svg':'image/svg+xml','js':'text/javascript','css':'text/css','html':'text/html','ttf':'font/ttf','json':'application/json'})[f.split('.').pop()]||'application/octet-stream')
 fs.createReadStream(f).pipe(res)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const origin='http://127.0.0.1:'+server.address().port
export const root=origin+'/preview/'
export const issues=[]
export async function open(w,h,ctx) {
 const context=ctx||await browser.newContext({locale:'en-US',viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<600,hasTouch:w<600})
 await context.route('**/*',r=>{if(new URL(r.request().url()).origin===origin)return r.continue();issues.push(r.request().url());return r.abort()})
 const page=await context.newPage()
 page.setDefaultTimeout(3500)
 page.on('pageerror',e=>issues.push(e.message))
 return page
}
export async function close(){await browser.close();server.close()}
