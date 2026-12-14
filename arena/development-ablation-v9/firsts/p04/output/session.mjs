import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
export async function run(root,test){
const server=createServer(async(req,res)=>{
 const file=req.url.replace(/^\/(?:library\/)?/,'')||'index.html'
 if (!/^[a-z]+\.(html|js|css)$/.test(file)) return res.writeHead(404).end()
 try{res.setHeader('Content-Type',{'html':'text/html','js':'text/javascript','css':'text/css'}[file.split('.').at(-1)]+'; charset=utf-8');res.end(await readFile(root+'/'+file))}catch{res.writeHead(404).end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
let browser
try{
 browser=await chromium.launch({args:['--disable-gpu']})
 const session=async(width,height,path='/')=>{
 const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500})
 const p=await ctx.newPage()
 p.on('pageerror',err=>console.error(err));p.setDefaultTimeout(3300)
 const url='http://127.0.0.1:'+server.address().port+path
 await p.goto(url)
 const snap=async(name)=>p.screenshot({path:'output/'+name+'-'+width+'.png'})
 const act=async(sel)=>width<500?p.locator(sel).tap():p.locator(sel).press('Enter')
 return {p,snap,act,url}
 }
 await test(session)
}finally{await browser?.close();server.close()}
}
