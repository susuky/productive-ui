
const {chromium}=require('playwright')
const fs=require('node:fs'), http=require('node:http'), path=require('node:path'), assert=require('node:assert/strict')
const profiles=[[1440,900],[390,640],[320,480]]
async function run(work){
  const server=http.createServer((req,res)=>{
    const match=/^\/rehearsal\/(index\.html|desk\.js|desk\.css|show\.json)?$/.exec(req.url)
    if(!match){ res.statusCode=404; res.end();return; }
    const name=match[1]||'index.html'
    res.setHeader('Content-Type',{'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','css':'text/css; charset=utf-8','json':'application/json; charset=utf-8'}[name.split('.')[1]])
    res.end(fs.readFileSync(path.resolve(__dirname,'../site',name)))
  })
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
  const origin=`http://127.0.0.1:${server.address().port}`, url=origin+'/rehearsal/'
  let browser, receiver
  try{
    const start=()=>chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']})
    browser=await start(); receiver=await start();console.log(new Date().toISOString(), 'Two independent Chromium processes',browser.version(),receiver.version())
    for(const [width,height] of profiles){
      const touch=width<500, name=String(width)
      const errors=[], blocked=[]
      async function fresh(instance=receiver){
        const ctx=await instance.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:touch,hasTouch:touch,acceptDownloads:true})
        await ctx.route('**/*',route=>{if(new URL(route.request().url()).origin===origin)return route.continue();blocked.push(route.request().url());return route.abort()})
        ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
        ctx.setDefaultTimeout(3000)
        return ctx
      }
      async function launch(ctx){
        const p=await ctx.newPage()
        await p.goto(url)
        await p.locator('#title').waitFor()
        await p.evaluate(()=>document.fonts.ready)
        return p
      }
      const ctx=await fresh(browser), p=await launch(ctx)
      const metrics=await p.evaluate(()=>({locale:navigator.language,screen:[innerWidth,innerHeight],dpr:devicePixelRatio,touch:navigator.maxTouchPoints,viewport:[visualViewport.width,visualViewport.height],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]}))
      console.log(name,JSON.stringify(metrics))
      assert.deepEqual(metrics.screen,[width,height]);assert.equal(metrics.locale,'en-US')
      assert.equal(metrics.dpr,1);assert.equal(metrics.touch>0,touch)
      async function press(p,selector){const b=typeof selector==='string'?p.locator(selector):selector;return touch?b.tap():b.click()}
      async function snap(p,file){
        await p.screenshot({path:path.join(__dirname,`${file}-${name}.png`),animations:"disabled"})
      }
      try{await work({name,width,height,touch,ctx,p,press,snap,fresh,launch,errors,blocked})}
      catch(e){console.log('Failure',name,JSON.stringify({errors,blocked}));throw e}
      assert.deepEqual(blocked,[])
      assert.deepEqual(errors,[])
      await ctx.close()
      console.log("PASS",name,"no external requests or page errors")
    }
  } finally{if(receiver)await receiver.close();if(browser)await browser.close();server.close();console.log('Stopped browser and server',new Date().toISOString())}
}
module.exports=run

