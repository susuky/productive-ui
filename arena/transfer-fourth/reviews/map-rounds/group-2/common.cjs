const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http')
const root=path.resolve(__dirname,'../..')
const aliases=['V01','V12','V13','V10']
const sizes=require('../../review.json').viewports, sample=path.join(root,'original/samples/round.json')
const sleep=t=>new Promise(r=>setTimeout(r,t))
const say=(...s)=>console.log(...s)
const T=(p,n)=>p.getByText(n,{exact:true})
const R=(p,r,n)=>p.getByRole(r, {name:n,exact:typeof n==='string'})
const snap=async(p,n)=>{await p.evaluate(()=>document.fonts.ready);await sleep(470);await p.screenshot({path:n+'.png',fullPage:false})}
const ui=async p=>p.locator('body').ariaSnapshot()
async function run(fn){
 const server=http.createServer((req,res)=>{
  const file=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)
  if(![...aliases,'original/app'].some(a=>file.startsWith(a+'/'))||file.includes('..')||!fs.existsSync(path.join(root,file))){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type', ({js:'text/javascript',mjs:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',png:'image/png',json:'application/json'})[file.split('.').pop()]||'application/octet-stream')
  fs.createReadStream(path.join(root,file)).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+'/'
 const b=await chromium.launch({headless:true,args:['--disable-gpu']})
 async function open(alias,idx=0,opts={}){
  let [width,height]=sizes[idx],touch=idx!==0
  let ctx=await b.newContext({viewport:{width,height},locale:'zh-TW',isMobile:touch,hasTouch:touch,deviceScaleFactor:1,acceptDownloads:true,...opts})
  await ctx.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  const p=await ctx.newPage()
  p.setDefaultTimeout(2400)
  p.h=touch;p.label=alias+'-'+width+'x'+height;p.host=url+alias+'/index.html'
  p.on('dialog',async d=>{say('dialog',d.message()); await d.accept()})
  await p.goto(p.host)
  await p.evaluate(()=>document.fonts.ready);await sleep(470)
  return p
 }
 try{await fn({open,b,url})}finally{await b.close();server.closeAllConnections();server.close()}
}
module.exports={run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}
