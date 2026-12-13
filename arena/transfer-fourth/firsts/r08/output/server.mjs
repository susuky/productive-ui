import {chromium} from 'playwright'
import {createServer}from 'node:http'
import {readFile}from'node:fs/promises'
export async function run(fn){
const s=createServer(async(req,res)=>{
const path=req.url.split('?')[0].replace('/deep/run/','')||'index.html'
try{
 if(!/^[a-zA-Z0-9./]+$/.test(path)||path.includes('..'))throw Error()
 const data=await readFile('site/'+path);res.setHeader('Content-Type',({js:'application/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',csv:'text/csv'})[path.split('.').pop()]+';charset=utf-8');res.end(data)
}catch{res.writeHead(404);res.end()}
})
await new Promise(r=>s.listen(0,'127.0.0.1',r))
const b=await chromium.launch({headless:true})
try{const url='http://127.0.0.1:'+s.address().port+'/deep/run/'
const ctx=await b.newContext(),page=await ctx.newPage()
page.setDefaultTimeout(3000)
page.on('pageerror',e=>console.log('browser error',e))
await page.goto(url)
await page.waitForSelector('.record')
await fn(page,b,url)
}finally{await b.close();s.close()}
}
