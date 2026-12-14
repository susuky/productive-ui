const {chromium}=require('playwright'),http=require('node:http'),fs=require('fs'),path=require('path')
const out=__dirname,base=process.cwd(),sample=path.resolve('original/sample.json'),sizes=[[1440,900],[390,640],[320,480]],aliases=['Y12','Y29','Y28','Y09']
const now=()=>new Date().toISOString(),write=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n')
let root,origin,browser,server
async function start(){
 server=http.createServer((req,res)=>{
 const filename=path.join(root,decodeURIComponent(new URL(req.url,origin).pathname).replace(/\/$/,'/index.html'))
 fs.readFile(filename,(err,data)=>{if(err){res.writeHead(404).end();return}
 res.writeHead(200,{'cache-control':'no-store','content-type':({'.html':'text/html','.css':'text/css','.json':'application/json','.js':'application/javascript','.mjs':'application/javascript','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png'})[path.extname(filename)]||'application/octet-stream'}).end(data)})})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 origin='http://127.0.0.1:'+server.address().port
 browser=await chromium.launch({headless:true})
}
async function stop(){await browser?.close();server?.closeAllConnections();server?.close()}
function change(alias){root=path.resolve(alias)}
async function open(alias,i=0){
 change(alias)
 const [width,height]=sizes[i],mobile=i>0
 const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',acceptDownloads:true})
 const outside=[]
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin===origin) return r.continue();outside.push(u.href);return r.abort()})
 const p=await ctx.newPage();p.setDefaultTimeout(2700)
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(origin+'/index.html')
 return {alias,i,p,ctx,width,height,mobile,errors,outside}
}
async function info(p){return p.evaluate(()=>({actualViewport:{width:innerWidth,height:innerHeight},visualViewportScale:visualViewport?.scale,locale:navigator.language,deviceScaleFactor:devicePixelRatio,touchPoints:navigator.maxTouchPoints,scrollWidth:document.documentElement.scrollWidth}))}
async function ui(p,limit=1300){
 const a=await p.evaluate(()=>[document.body.innerText,[...document.querySelectorAll('input,select,textarea,button,a,summary,[role=button],[role=combobox],label[for]')].filter(e=>e.offsetWidth||e.offsetHeight||e.type==='file').map(e=>[e.tagName,e.type,e.id,e.getAttribute('aria-label'),e.placeholder,e.innerText?.slice(0,80),e.title,e.disabled?'disabled':null].filter(Boolean).join('|'))])
 console.log(a[0].slice(0,limit),'\nControls:',a[1].slice(0,28).join(' / '))
}
async function run(fn){try{await start();await fn()}catch(e){console.error(e);process.exitCode=1}finally{await stop()}}
module.exports={fs,path,out,base,sample,sizes,aliases,now,write,run,change,open,ui,info}
