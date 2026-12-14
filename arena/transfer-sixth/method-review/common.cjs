const {chromium}=require('playwright')
const fs=require('node:fs'), http=require('node:http'), path=require('node:path')
const chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
const sizes=[[1440,900],[390,640],[320,480]]
async function run(name,fn) {
 const base=path.resolve('../inputs/'+name+'/product')
 const server=http.createServer((req,res)=>{
   const file=path.join(base,new URL(req.url,'http://127.0.0.1/').pathname.replace(/^\/site\//,''))
   const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml'}
   fs.readFile(file,(err,d)=>{if(err){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(d)})
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+'/site/index.html'
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--disable-gpu']})
 const open=async (w,h,mobile=w<700)=>{
  const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<700,isMobile:mobile,deviceScaleFactor:1})
  await context.route('**/*',r=>r.request().url().startsWith(new URL(url).origin+'/')?r.continue():r.abort('failed'))
  const p=await context.newPage()
  p.setDefaultTimeout(4800)
  p.on('pageerror',e=>console.log('pageerror',e.message))
  return p
 }
 try {
  for(const [w,h] of sizes){
   const dir=name+'-'+w;fs.mkdirSync(dir,{recursive:true})
   const p=await open(w,h)
   const mobile=w<700
   const click=async loc=>mobile?loc.tap():loc.click()
   const save=async (loc,file)=>{const [d]=await Promise.all([p.waitForEvent('download'),click(loc)]);await d.saveAs(dir+'/'+file);return d.suggestedFilename()}
   const log={w,h,url,browser:browser.version()}
   try{await fn({dir,p,click,save,url,w,h,open,log,mobile})}catch(e){log.error=e.stack;await p.screenshot({path:dir+'/error.png'});console.error(e.stack);process.exitCode=1}
   fs.writeFileSync(dir+'/trace.json',JSON.stringify(log,null,2)+'\n')
   await p.context().close();console.log(dir,log)
  }
 } finally {await browser.close();server.close()}
}
module.exports={run}
