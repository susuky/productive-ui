const {chromium}=require('playwright')
const fs=require('node:fs')
const http=require('node:http')
const path=require('node:path')
const root=path.resolve('site')
const sizes=[[1440,900],[390,640],[320,480]]
async function run(callback){
 const server=http.createServer((req,res)=>{
  let rel=new URL(req.url,'http://localhost').pathname.replace(/^\/app\//,'')
  if(!rel)rel='index.html'
  const p=path.resolve(root,rel)
  if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html'})[path.extname(p)]||'text/plain')
  fs.createReadStream(p).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base='http://127.0.0.1:'+server.address().port+'/app/'
 let browser
 try{
  browser=await chromium.launch({headless:true,args:['--disable-gpu']})
  console.log(new Date(),browser.version(),base)
  async function open(size,url=base){
   const [width,height]=size,mobile=width<600
   const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true})
   const page=await ctx.newPage()
   page.setDefaultTimeout(4200)
   await ctx.route('**/*',route=>{
    const u=new URL(route.request().url())
    if(u.origin===new URL(base).origin||['data:','blob:'].includes(u.protocol))return route.continue()
    console.log('blocked',u.origin);return route.abort()
   })
   page.on('pageerror',e=>console.log('Page error',e))
   page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.type(),m.text())})
   await page.goto(url)
   await page.locator('#review svg').waitFor()
   await page.waitForTimeout(180)
   console.log(size,await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,window.devicePixelRatio,navigator.language,navigator.maxTouchPoints]))
   const click=s=>mobile?page.locator(s).first().tap():page.locator(s).first().click()
   const shot=async name=>{await page.waitForTimeout(125);await page.screenshot({path:'output/'+name+'-'+width+'.png'})}
   return {page,click,shot,ctx,mobile}
  }
  await callback(open,sizes,base)
 } finally {if(browser)await browser.close();server.close()}
}
module.exports=run
if(require.main===module)run(async(open,sizes)=>{for(const size of sizes){const {shot,ctx}=await open(size);await shot(process.argv[2]||'baseline');await ctx.close()}})
