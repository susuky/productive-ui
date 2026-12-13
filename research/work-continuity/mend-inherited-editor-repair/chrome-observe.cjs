const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), { chromium } = require('playwright'), assert = require('node:assert/strict')
const rev=process.env.REV||'inherited editor candidate',root=path.resolve(process.env.STAGE||'candidate')
const folder=process.env.EVIDENCE||'evidence'
const dest=n=>path.resolve(folder,n)
fs.mkdirSync(folder,{recursive:true})
const write=(n,obj)=>fs.writeFileSync(dest(n),typeof obj==='string'?obj:JSON.stringify(obj,null,2)+'\n')
const logs=[]
function log(event,data={}){const row={time:new Date().toISOString(),event,...data};logs.push(row);fs.appendFileSync(dest('events.jsonl'),JSON.stringify(row)+'\n')}
function serve(){const server=http.createServer((r,res)=>{
const fn=path.join(root,decodeURIComponent(r.url.split('?')[0])).replace(/\/$/,'/index.html')
const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.woff2':'font/woff2','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpeg':'image/jpeg','.webp':'image/webp'}[path.extname(fn)]
if(!path.resolve(fn).startsWith(path.resolve(root,'docs')+'/')||!type||!fs.existsSync(fn)){log('not-found',{url:r.url});res.writeHead(404);res.end();return}
res.writeHead(200,{'Content-Type':type});fs.createReadStream(fn).pipe(res)
});return server}
async function run(main){const server=serve()
await new Promise(ok=>server.listen(0,'127.0.0.1',ok)); const url='http://127.0.0.1:'+server.address().port+'/docs/apps/mend/'
let browser
try{browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});log('run',{url,rev,browser:browser.version()})
async function context(width=1440,height=900){const ctx=await browser.newContext({viewport:{width,height},acceptDownloads:true,locale:'en-US',isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1})
ctx.setDefaultTimeout(3500)
ctx.on('page',p=>{p.on('pageerror',e=>log('pageerror',{message:e.message}));p.on('console',m=>{if(m.type()==='error') log('console',{text:m.text(),location:m.location()})})})
return ctx}
async function page(ctx){const p=await ctx.newPage();await p.goto(url);await p.waitForTimeout(190);return p}
await main({context,page,url,browser})
}finally{await browser?.close();server.closeAllConnections();server.close();log('closed')}}
const shot=async(p,n)=>{await p.screenshot({path:dest(n+'.png'),animations:'disabled'})}
const snapshot=async(p,n)=>{const text=await p.locator('body').ariaSnapshot(); write(n+'.txt',text);await shot(p,n);return text}
const btn=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
module.exports={folder,dest,log,write,run,shot,snapshot,btn,rev,assert}

