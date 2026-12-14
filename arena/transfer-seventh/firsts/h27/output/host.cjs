const fs=require('node:fs'), path=require('node:path'),http=require('node:http'), {chromium}=require('playwright');
const root=path.resolve(__dirname,'..')
const fixtures=path.join(root,'input','fixtures')
const types={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',wasm:'application/wasm'}
async function run(test){
 const server=http.createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost').pathname, target=path.join(root,url.endsWith('/')?url+'index.html':url)
   if(!url.startsWith('/site/')&&!url.startsWith('/input/product/')||!fs.existsSync(target)) {res.writeHead(404);res.end();return}
   res.setHeader('Content-Type',types[target.split('.').pop()]||'application/octet-stream')
   fs.createReadStream(target).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const origin='http://127.0.0.1:'+server.address().port
 let browser
 try{
   browser=await chromium.launch({headless:true,args:['--disable-gpu']})
   const visit=async(width,dir='site')=>{
    const mobile=width<700
    const context=await browser.newContext({locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile, viewport:{width,height:width===1440?900:width===390?640:480}})
    const page=await context.newPage()
    page.setDefaultTimeout(3800)
    const errors=[]
    page.on('pageerror',e=>{console.error('page error',e.message);errors.push(e.message)})
    await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())
    await page.goto(origin+'/'+dir+'/')
    await page.waitForSelector('body.loaded')
    const viewport=await page.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints])
    console.log('viewport',viewport)
    const touch=await context.newCDPSession(page)
    const drag=async (x,y,u,v)=>{
      if(!mobile){
        await page.mouse.move(x,y)
        await page.mouse.down()
        await page.mouse.move(u,v,{steps:14})
        await page.mouse.up()
      }else{
        const send=(type,x,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]})
        await send('touchStart',x,y)
        for(let i=1;i<=14;i++) await send('touchMove',x+(u-x)*i/14,y+(v-y)*i/14)
        await send('touchEnd')
      }
      await page.waitForTimeout(150)
    }
    const press=loc=>page.locator(loc)[mobile?'tap':'click']()
    const snap=name=>page.screenshot({path:path.join(__dirname,name+'-'+width+'.png')})
    return {context,page,mobile,press,drag,snap,viewport,errors}
   }
   await test({visit,fixtures,root})
 } finally{
  if(browser) await browser.close()
  server.close()
 }
}
module.exports=run
