const http = require('node:http')
const fs = require('node:fs')
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path = require('node:path')
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.ttf':'font/ttf'}
module.exports = async run=>{
 const server=http.createServer((req,res)=>{
  let name=req.url.split('/').at(-1)||'index.html'
  if(!/^[\w.-]+$/.test(name)||!fs.existsSync('site/'+name)||!mime[path.extname(name)]) return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':mime[path.extname(name)]})
  fs.createReadStream('site/'+name).pipe(res)
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const base='http://127.0.0.1:'+server.address().port
 const browser=await chromium.launch({args:['--disable-gpu']})
 const issues=[]
 const pages=[]
 async function open(width, height) {
  const mobile=width<760
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:mobile,hasTouch:mobile})
  await context.route('**/*',route=>{ if(route.request().url().startsWith(base+'/')) return route.continue(); issues.push(route.request().url()); return route.abort() })
  const p=await context.newPage()
  p.on('filechooser',()=>console.log('Native file chooser opened'))
  pages.push(p)
  p.setDefaultTimeout(2500)
  p.on('pageerror',e=>{issues.push(e.message); console.error(e)})
  await p.goto(base+'/demo/ledger/')
  await p.locator('#desk').waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const view=await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints,document.documentElement.scrollWidth,document.documentElement.scrollHeight])
  console.log('viewport, scale, touch points, document',view)
  assert.deepEqual(view.slice(0,3),[width,height,1])
  return p
 }
 try{await run(open);assert.deepEqual(issues,[])}catch(e){console.error('First failure',e);process.exitCode=1;for(const [i,p] of pages.entries()) if(!p.isClosed()) await p.screenshot({path:'output/'+(process.env.TAG||'first')+'-fail'+i+'.png'}).catch(()=>{})}
 finally{await browser.close();server.close()}
}
