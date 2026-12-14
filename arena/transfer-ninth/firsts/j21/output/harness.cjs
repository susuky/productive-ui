const {chromium}=require('playwright')
const fs=require('node:fs')
const http=require('node:http')
const path=require('node:path')
const assert=require('node:assert/strict')
const chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
const dimensions=[[1440,900],[390,640],[320,480]]
const mime={'.svg':'image/svg+xml','.js':'application/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.html':'text/html'}
async function run(fn,sizes=dimensions){
  const server=http.createServer((req,res)=>{
    const file=req.url==='/download.svg'?'output/download.svg':req.url==='/work/'?'site/index.html':req.url.replace(/^\/work\//,'site/')
    if ((!req.url.startsWith('/work/') && req.url!=='/download.svg')||file.includes('..')||!fs.existsSync(file)) return res.writeHead(404).end()
    res.writeHead(200,{'content-type':mime[path.extname(file)]||'text/plain'})
    fs.createReadStream(file).pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const origin='http://127.0.0.1:'+server.address().port
  let browser
  try{
    browser=await chromium.launch({executablePath:chrome,headless:true,args:['--disable-gpu']})
    console.log('Chromium',browser.version(),'Playwright',require('playwright/package.json').version)
    for(const [width,height] of sizes){
      const mobile=width<600, errors=[]
      const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']})
      await ctx.route('**/*',r=>{if(new URL(r.request().url()).origin===origin)return r.continue(); errors.push(r.request().url());return r.abort()})
      const page=await ctx.newPage()
      page.setDefaultTimeout(3500)
      page.on('pageerror',e=>errors.push(String(e)))
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
      const tp=await ctx.newCDPSession(page)
      const touch=(type,x,y)=>tp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y}]})
      async function drag(x,y,X,Y) {
        if(mobile) {
          await touch('touchStart',x,y)
          for(let k=1;k<=5;k++){await page.waitForTimeout(55);await touch('touchMove',x+(X-x)*k/5,y+(Y-y)*k/5)}; await page.waitForTimeout(135)
          await touch('touchEnd')
        } else {
          await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(X,Y,{steps:5});await page.mouse.up()
        }
      }
      const use=async loc=>{if(mobile){await loc.tap(); await page.waitForTimeout(200)}else await loc.click()}
      const tid=id=>page.getByTestId(id)
      const txt=name=>page.getByText(name,{exact:true})
      const drawing=()=>page.evaluate(()=>window.__asciiflow__.getCommittedText())
      const shot=async name=>{
        const guide=fs.readFileSync('guide/scripts/shoot.mjs','utf8')
        const lint=guide.slice(guide.indexOf('function lintPage() {'),guide.indexOf('async function lint() {')).trim()
        const end=lint.lastIndexOf('}')
        const hints=await page.evaluate('('+lint.slice(0,end+1)+')()')
        console.log(name,width,'lint',JSON.stringify(hints))
        await page.screenshot({path:'output/'+name+'-'+width+'.png'})
      }
      const paste=async text=>{
        await page.evaluate(s=>navigator.clipboard.writeText(s),text)
        await page.keyboard.press('Control+v')
        await page.waitForTimeout(100)
      }
      try{
        await page.goto(origin+'/work/')
        await tid('export-button').waitFor()
        await page.locator('#logo-interstitial').waitFor({state:'hidden',timeout:5000})
        console.log('viewport',await page.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,document.documentElement.scrollWidth,devicePixelRatio,window.__asciiflow__.getCellSize()]))
        await fn({page,ctx,width,height,mobile,drag,use,tid,txt,drawing,shot,paste,origin})
        assert.deepEqual(errors,[])
      }catch(e){console.error(width,e,errors);await shot('failure-'+Date.now());process.exitCode=1}
      finally{await ctx.close()}
    }
  }finally{await browser?.close();server.close()}
}
module.exports={run,assert,fs}
