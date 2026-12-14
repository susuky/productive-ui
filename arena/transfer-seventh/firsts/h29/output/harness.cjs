const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const http = require('node:http')
const out = name => path.join(__dirname,name)
const base = path.resolve(__dirname,'../site')
const sample = path.resolve(__dirname,'../input/session.json')
const seed = JSON.parse(fs.readFileSync(sample))
async function run(name,body){
 const srv=http.createServer((req,res)=>{
  let f=decodeURIComponent(req.url.split('?')[0]).replace(/^\/audio\/field\//,'')||'index.html'
  f=path.resolve(base,f)
  if(!f.startsWith(base+'/') || !fs.existsSync(f) || !fs.statSync(f).isFile())return res.writeHead(404).end()
  const ext=path.extname(f)
  const h={'Content-Type':{'.txt':'text/plain','.css':'text/css','.json':'application/json','.html':'text/html','.js':'text/javascript','.wav':'audio/wav'}[ext],'Accept-Ranges':'bytes'}
  const size=fs.statSync(f).size
  if(req.headers.range){
   const [start,end]=req.headers.range.slice(6).split('-')
   const a=Number(start),b=end?Number(end):size-1
   res.writeHead(206,{...h,'Content-Range':'bytes '+a+'-'+b+'/'+size,'Content-Length':b-a+1})
   fs.createReadStream(f,{start:a,end:b}).pipe(res)
  } else {res.writeHead(200,{...h,'Content-Length':size});fs.createReadStream(f).pipe(res)}
 })
 await new Promise(r=>srv.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+srv.address().port
 const url=origin+'/audio/field/'
 const log=(...args)=>{console.log(...args);fs.appendFileSync(out(name+'.log'),[new Date().toISOString(),...args.map(x=>typeof x==='string'?x:JSON.stringify(x))].join(' ')+'\n')}
 let b
 try {
  b=await chromium.launch({headless:true,args:['--disable-gpu']})
  const make=async(width=1440,height=900,previous)=>{
   const context=await b.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,acceptDownloads:true})
   await context.route('**/*',route=>{if(!route.request().url().startsWith(origin+'/')){log('BLOCKED',route.request().url());return route.abort()}return route.continue()})
   if(previous)await context.addInitScript(data=>{if(!localStorage.getItem('field-notes:v1'))localStorage.setItem('field-notes:v1',JSON.stringify(data))},previous)
   const p=await context.newPage()
   p.on('pageerror',e=>log('PAGEERROR',e.stack))
   p.setDefaultTimeout(5000)
   await p.goto(url)
   log('Viewport',await p.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,touch:navigator.maxTouchPoints,lang:navigator.language})))
   return p
  }
  log('start',name,b.version())
  await body({make,log,b,url})
  log('PASS',name)
 } catch(e){log('FAIL',e.stack);process.exitCode=1}
 finally{await b?.close();srv.closeAllConnections();srv.close()}
}
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')))
async function download(p,button,name){const d=p.waitForEvent('download');await p.locator(button).click();const file=await d;await file.saveAs(out(name));return fs.readFileSync(out(name),'utf8')}
async function open(p,file=sample){const fc=p.waitForEvent('filechooser');await p.locator('#open').click();await (await fc).setFiles(file);await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Opened'))}
const shot=(p,name)=>p.screenshot({path:out(name+'.png')})
module.exports={run,out,assert,seed,state,sample,shot,fs,open,download}
