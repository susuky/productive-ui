const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const base=path.resolve(__dirname,'extracted/docs')
const server=http.createServer((req,res)=>{
 let file=path.resolve(base,'.'+new URL(req.url,'http://127.0.0.1').pathname.replace(/\/$/,'/index.html'))
 if(!file.startsWith(base+'/')||!fs.existsSync(file)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'content-type':({'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream'})
 fs.createReadStream(file).pipe(res)
})
const wait=(n=230)=>new Promise(r=>setTimeout(r,n)), shot=async(p,fn)=>{await wait();await p.screenshot({path:fn+'.png'})},ui=async p=>console.log(await p.locator('body').ariaSnapshot())
const get=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const newp=async(c,u)=>{let p=await c.newPage();p.setDefaultTimeout(2200);p.on('pageerror',e=>console.log('BROWSER-ERROR',e));await p.goto(u);await p.evaluate(()=>document.fonts.ready);await wait();return p}
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let b
 try {
 b=await chromium.launch({headless:true})
 const u='http://127.0.0.1:'+server.address().port+'/apps/mend/'
 const context=(width=1440,height=900)=>b.newContext({viewport:{width,height},isMobile:width<640,hasTouch:width<640,acceptDownloads:true})
 const c=await context(),p=await newp(c,u)
 await process.argv.slice(2).reduce(async (last,script)=>{await last;await require('./'+script)({p,c,b,u,wait,shot,ui,context,get,newp,fs,assert})},Promise.resolve())
 }finally{if(b)await b.close();server.closeAllConnections();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

