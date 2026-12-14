const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve('site')
const srv=http.createServer((req,res)=>{
  const reqpath = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\/project\//,'')
  const file=path.resolve(root, reqpath.endsWith('/')||!reqpath?reqpath+'index.html':reqpath)
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.woff2':'font/woff2','.csv':'text/csv'})[path.extname(file)]||'application/octet-stream')
  fs.createReadStream(file).pipe(res)
})
async function check(run){
  await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve))
  const origin='http://127.0.0.1:'+srv.address().port, url=origin+'/project/'
  let browser
  try{
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
    for(const [width,height] of [[1440,900],[390,640],[320,480]]){
      const mobile=width<600
      const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',acceptDownloads:true})
      const page=await ctx.newPage()
      page.setDefaultTimeout(3000)
      page.on('pageerror',e=>console.log('page error',e.message))
      await ctx.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())
      await page.goto(url)
      const measure=()=>page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight])
      console.log(width,'CSS',await measure())
      const snap=async label=>await page.screenshot({path:'output/'+label+'-'+width+'.png'})
      const press=loc=>mobile?loc.tap():loc.click()
      try{await run({ctx,page,width,height,mobile,press,snap,measure,url})}catch(e){console.error(e.message);await snap('error-'+Date.now());process.exitCode=1}finally{await ctx.close()}
    }
  }finally{if(browser)await browser.close();srv.close()}
}
module.exports=check

