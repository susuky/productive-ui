const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const viewports=[[1440,900],[390,640],[320,480]]
module.exports=async (run,views=viewports)=>{
  const server=http.createServer((req,res)=>{
    let file=req.url.substring('/lib/'.length)||'index.html'
    if(!req.url.startsWith('/lib/')||file.includes('..')||!fs.existsSync('site/'+file)){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',({'js':'text/javascript',css:'text/css',html:'text/html',json:'application/json',svg:'image/svg+xml'})[file.split('.').pop()]||'application/octet-stream')
    res.end(fs.readFileSync('site/'+file))
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  let browser;
  try{
    browser=await chromium.launch({headless:true})
    const root='http://127.0.0.1:'+server.address().port+'/lib/'
    for(let [width,height] of views){
      const mobile=width<=500,settings={viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US'}
      const ctx=await browser.newContext(settings)
      await ctx.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
      const p=await ctx.newPage()
      p.setDefaultTimeout(2800)
      p.on('pageerror',e=>console.log('ERROR',e.message))
      await p.goto(root)
      console.log('viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]))
      const shot=async (name)=>p.screenshot({path:'output/'+name+'-'+width+'.png',animations:'disabled'})
      await run({p,root,width,height,shot,ctx,browser,settings,mobile})
      await ctx.close()
    }
  }finally{await browser?.close();server.close()}
}
if(require.main===module) module.exports(async({p,shot,mobile})=>{if(!mobile)console.log((await p.locator('body').innerText()).slice(0,700));await shot('original')})
