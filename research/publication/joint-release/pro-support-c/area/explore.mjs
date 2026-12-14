import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=path.resolve(process.env.AREA_SOURCE_ROOT||process.cwd())
const work=path.resolve(process.env.AREA_OUTPUT_DIR||'.artifacts/support-c/area/explore')
await mkdir(work,{recursive:true})
const server=createServer(async(req,res)=>{
 let url=new URL(req.url,'http://localhost').pathname
 if(url.endsWith('/'))url+='index.html'
 const file=path.join(root,'docs',url)
 const data=await readFile(file).catch(()=>null)
 if(!data)return res.writeHead(404).end()
 const type={'.svg':'image/svg+xml','.js':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.pdf':'application/pdf'}[path.extname(file)]
 res.writeHead(200,{'Content-Type':type||'application/octet-stream'}).end(data)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const origin='http://127.0.0.1:'+server.address().port+'/apps/area-studio/'
const browser=await chromium.launch(process.env.AREA_CHROMIUM?{executablePath:process.env.AREA_CHROMIUM}:{channel:'chrome',args:['--disable-gpu']})
const errors=[],report=[]
const observe=async(p,name,extra={})=>{
 const result={name,...extra,...await p.evaluate(()=>({saved:JSON.parse(localStorage.getItem('area-studio.notebook')),note:document.getElementById('note').value,guess:document.getElementById('guess').value,help:document.getElementById('help').textContent,result:document.getElementById('result').textContent}))}
 report.push(result)
 console.log(JSON.stringify(result))
}
const start=async(ctx,shape)=>{
 const p=await ctx.newPage()
 p.setDefaultTimeout(3000)
 p.on('pageerror',error=>errors.push(error.message))
 await p.goto(origin+'?shape='+shape)
 await p.evaluate(async()=>{await document.fonts.ready;await navigator.serviceWorker.ready})
 return p
}
try{
 const ctx=await browser.newContext({viewport:{width:1440,height:900}})
 const a=await start(ctx,'parallelogram')
 await a.fill('#note','Parallelogram explanation from tab A.')
 const b=await start(ctx,'triangle')
 await b.fill('#note','Triangle explanation from tab B.')
 await a.fill('#guess','35')
 await b.reload()
 await observe(b,'two tabs: changing area in A after note in B')
 await a.selectOption('#task','1')
 await observe(a,'switch back to triangle in the first tab')
 await ctx.close()
 const short=await browser.newContext({viewport:{width:320,height:568},hasTouch:true})
 const p=await start(short,'trapezoid')
 await p.screenshot({path:work+'/320-opening.png'})
 await p.click('#hint')
 await p.screenshot({path:work+'/320-hint.png'})
 await observe(p,'short phone hint')
 await short.close()
 console.log(JSON.stringify({pageErrors:errors}))
 await writeFile(work+'/report.json',JSON.stringify({report,errors},null,2))
}finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
