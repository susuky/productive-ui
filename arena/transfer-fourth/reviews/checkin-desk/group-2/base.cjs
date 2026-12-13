const {chromium}=require('playwright'),fs=require("fs"),http=require("http"),path=require("path")
const root=path.resolve('../..'), input=path.join(root,'original/samples/evening.json'), read=f=>JSON.parse(fs.readFileSync(f,'utf8')), aliases=read(path.join(root,'comparison.json')).groups.find(x=>x.group===2).entries.map(e=>e.alias), sizes=read(path.join(root,'review.json')).viewports
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const out=(f,v)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,typeof v==='string'?v:JSON.stringify(v,null,2)+'\n')}
async function run(work){
const server=http.createServer((req,res)=>{
const s=decodeURIComponent(req.url.split('?')[0]),file=path.join(root,s)
if(![...aliases,'original/app'].some(dir=>file.startsWith(root+'/'+dir+'/'))||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2'})[file.split('.').pop()]||'application/octet-stream')
fs.createReadStream(file).pipe(res)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
let browser
try{
browser=await chromium.launch({headless:true,args:['--disable-gpu']})
const open=async(a,size=0,seed=null)=>{
const [width,height]=sizes[size],mobile=!!size
let url='http://127.0.0.1:'+server.address().port,opts={viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,locale:'zh-TW',acceptDownloads:true}
if(seed)opts.storageState={cookies:[],origins:[{origin:url,localStorage:[{name:'checkin-desk/v1',value:JSON.stringify(seed)}]}]}
const ctx=await browser.newContext(opts),p=await ctx.newPage(),journal=[]
p.setDefaultTimeout(2600)
p.on('dialog',async d=>{journal.push({dialog:d.type(),message:d.message()});await d.accept()})
p.on('pageerror',e=>journal.push({pageerror:e.message}))
await p.goto(url+'/'+a+'/index.html')
await settle(p)
return {a,size,ctx,p,width,height,mobile,journal}
}
await work(open)
}finally{if(browser)await browser.close();server.closeAllConnections?.();server.close()}
}
async function settle(p,ms=370){await p.evaluate(()=>document.fonts.ready);await wait(ms)}
module.exports={run,wait,out,read,aliases,sizes,settle,fs,path,input}
