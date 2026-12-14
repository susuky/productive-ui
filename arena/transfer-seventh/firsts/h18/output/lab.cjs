const {chromium}=require('playwright')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.wasm':'application/wasm'}
module.exports=async function lab(run) {
 const server=http.createServer((req,res)=>{
  let [p]=req.url.split('?'); let f=p.replace(/^\/studio\//,'site/').replace(/^\/original\//,'input/product/')
  if(f.endsWith('/')) f+='index.html'
  if(!/^(site|input\/product)\//.test(f)||f.includes('..')||!fs.existsSync(f)){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream')
  fs.createReadStream(f).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port
 let browser
 try{
  browser=await chromium.launch({args:['--disable-gpu']})
  async function open(width,orig=false){
   const phone=width!==1440,height=({1440:900,390:640,320:480})[width]
   const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone,acceptDownloads:true})
   const page=await ctx.newPage(), errors=[], outside=[]
   page.setDefaultTimeout(3000)
   await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():(outside.push(r.request().url()),r.abort()))
   page.on('pageerror',e=>{errors.push(e.message); console.log('ERROR',e.message)})
   await page.goto(base+(orig?'/original/':'/studio/'))
   await page.waitForSelector('body.loaded'); await page.waitForTimeout(150)
   const act=async s=>{let node=typeof s==='string'?page.locator(s):s; return phone?node.tap():node.click()}
   const shot=async id=>page.screenshot({path:'output/'+id+'-'+width+'.png'})
   const dims=await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.clientWidth,devicePixelRatio,navigator.maxTouchPoints])
   const state=()=>page.evaluate(()=>[AppConfig.WIDTH,AppConfig.HEIGHT,AppConfig.TOOL.name,AppConfig.layer?.name,AppConfig.layers.map(l=>[l.name,l.visible]),State.action_history_index,State.action_history.length,AppConfig.ZOOM])
   return {page,ctx,phone,errors,outside,act,shot,dims,state}
  }
  await run(open)
 }finally{await browser?.close();server.closeAllConnections();server.close()}
}
