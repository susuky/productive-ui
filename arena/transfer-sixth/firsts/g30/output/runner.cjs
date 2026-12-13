const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict')
const chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
const sample=fs.readFileSync('input/dependencies.dot','utf8')
async function run(fn){
const server=http.createServer((req,res)=>{
 const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)
 if(!p||p.includes('..')||!fs.existsSync(p)){res.writeHead(404);res.end();return}
 const file=p.endsWith('/')?p+'index.html':p
 res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml'})[path.extname(file)]||'text/plain')
 res.end(fs.readFileSync(file))
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath:chrome,args:['--disable-gpu','--no-sandbox']})
const open=async(width=1440,which='/site/')=>{
 const context=await browser.newContext({viewport:{width,height:width===1440?900:width===390?640:480},isMobile:width<500,hasTouch:width<500,locale:'en-US',deviceScaleFactor:1,acceptDownloads:true})
 await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():(console.log('blocked',r.request().url()),r.abort()))
 const p=await context.newPage()
 p.on('pageerror',e=>console.error('pageerror',e))
 p.setDefaultTimeout(3500)
 await p.goto(which.startsWith('/')?base+which:which)
 await p.waitForTimeout(300)
 console.log('viewport',await p.evaluate(()=>[innerWidth,innerHeight,navigator.maxTouchPoints,devicePixelRatio,navigator.language]))
 return p
}
try {await fn({open,base,browser,sample,assert,fs})}finally{await browser.close();server.close()}
}
module.exports=run
