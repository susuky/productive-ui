const { chromium }=require('playwright'),fs=require('fs'),http=require('http'),path=require('path')
module.exports=async function run(callback,site='site'){
const server=http.createServer((req,res)=>{
 let file=path.resolve(site,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'))
 if(!file.startsWith(path.resolve(site)+'/')||!fs.existsSync(file)){res.writeHead(404).end();return}
 res.setHeader('content-type',({'.js':'application/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.dot':'text/plain'})[path.extname(file)]||'text/plain')
 fs.createReadStream(file).pipe(res)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
let browser
try{
browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--disable-gpu']})
const base='http://127.0.0.1:'+server.address().port+'/'
const page=async(width,url=base)=>{
let context=await browser.newContext({viewport:{width,height:({320:480,390:640})[width]||900},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500,locale:'en-US',acceptDownloads:true})
await context.route('**/*',r=>{if(r.request().url().startsWith(base))return r.continue();console.log('blocked',r.request().url().slice(0,80));return r.abort()})
let p=await context.newPage();p.setDefaultTimeout(3500);p.on('pageerror',e=>console.log('page error',String(e)));await p.goto(url);await p.waitForTimeout(500)
console.log(width,url.slice(0,55),await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,document.documentElement.scrollWidth]));return p}
await callback({page,browser,base})
}finally{await browser?.close();server.close()}
}
