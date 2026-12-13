const {chromium}=require("playwright"), fs=require("fs"),http=require('http'),path=require('path'), assert=require("assert/strict")
module.exports=async function run(f,root='site'){
  const server=http.createServer((req,res)=>{
    const file=new URL(req.url,"http://localhost").pathname.replace(/^\/print-shop\/editor\//,'')||"index.html"
    if(!/^[a-zA-Z0-9_.-]+$/.test(file)||!fs.existsSync(root+"/"+file)){res.writeHead(404);res.end();return}
    res.writeHead(200,{"Content-Type":{'js':'text/javascript','css':'text/css','html':'text/html','json':'application/json','svg':'image/svg+xml'}[file.split('.').pop()]+";charset=utf-8","Cache-Control":"no-store"})
    res.end(fs.readFileSync(root+"/"+file))
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const origin="http://127.0.0.1:"+server.address().port, url=origin+"/print-shop/editor/"
  let browser
  try{
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:[...(process.env.DENY_STORAGE ? ['--disable-local-storage'] : []),'--disable-gpu','--disable-dev-shm-usage']})
    const errors=[], blocked=[]
    async function app(width=320,height=480){
      const mobile=width<=720
      const ctx=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true})
      await ctx.route('**/*',r=>{if(r.request().url().startsWith(origin+'/'))return r.continue();blocked.push(r.request().url());return r.abort()})
      const p=await ctx.newPage()
      p.on("pageerror",e=>errors.push(String(e)))
      p.setDefaultTimeout(3500)
      async function open(){ await p.goto(url); await p.locator('#paper [data-id]').first().waitFor({state:"attached"}) }
      await open()
      const loc=s=>typeof s==='string'?p.locator(s):s, click=s=>mobile?loc(s).tap():loc(s).click(), snap=s=>p.screenshot({path:'output/'+s+'.png'}), down=async (s,file)=>{
        let [d]=await Promise.all([p.waitForEvent('download'),click(s)])
        await d.saveAs('output/'+file)
        return d.suggestedFilename()
      }
      const upload=async (f)=>{await click("summary");let [dialog]=await Promise.all([p.waitForEvent('filechooser'),click('#import')]);await dialog.setFiles('output/'+f);await p.locator('#toast').waitFor({state:'visible'})}
      return {ctx,p,click,loc,snap,down,upload,open,mobile,url}
    }
    await f({app,swap:d=>root=d,errors,blocked,browser,origin,url,assert})
    assert.deepEqual(errors,[])
    assert.deepEqual(blocked,[])
  }finally{await browser?.close();server.close()}
}
