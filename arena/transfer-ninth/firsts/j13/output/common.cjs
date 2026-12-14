const {chromium}=require('playwright')
const fs=require('node:fs'),http=require('node:http')
const config={
 executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
 args:['--disable-gpu','--use-mock-keychain','--password-store=basic'],headless:true
}
const server=http.createServer((req,res)=>{
 const name=req.url.replace(/^\/studio\//,'')||'index.html'
 if(!/^[a-z0-9./-]+$/i.test(name)||name.includes('..')||!fs.existsSync('site/'+name)){
  res.writeHead(404);res.end();return
 }
 const mime={css:'text/css',js:'text/javascript',json:'application/json',html:'text/html',ttf:'font/ttf',svg:'image/svg+xml',csv:'text/csv'}
 res.setHeader('Content-Type',mime[name.split('.').at(-1)]||'text/plain')
 res.end(fs.readFileSync('site/'+name))
})
module.exports=async function run(sizes,fn){
 let browser
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const origin='http://127.0.0.1:'+server.address().port
  browser=await chromium.launch(config)
  console.log(new Date().toISOString(),browser.version())
  for(const [width,height] of sizes){
   const phone=width<800
   const context=await browser.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:phone,hasTouch:phone,serviceWorkers:'block',acceptDownloads:true})
   const page=await context.newPage()
   await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort())
   page.setDefaultTimeout(4000)
   page.on('pageerror',e=>{console.error('Page error',e);process.exitCode=1})
   page.on('console',m=>{if(m.type()==='error')console.error('Console error',m.text())})
   try{
    await page.goto(origin+'/studio/')
    await page.waitForSelector('#list li')
    await page.evaluate(()=>document.fonts.ready)
    console.log('Viewport',await page.evaluate(()=>({innerWidth,innerHeight,body:document.body.scrollWidth,height:document.body.scrollHeight})))
    const tap=async target=>{
      if(typeof target==='string')target=page.locator(target)
      return phone?target.tap():target.click()
    }
    await fn(page,width,tap)
   }catch(err){
    console.error('FAIL',width,err);process.exitCode=1
    await page.screenshot({path:'output/failure-'+Date.now()+'-'+width+'.png'})
   }finally{await context.close()}
  }
 }finally{await browser?.close();server.close()}
}

