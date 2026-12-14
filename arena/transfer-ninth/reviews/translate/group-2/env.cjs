const fs=require("node:fs"),path=require('node:path'),http=require("node:http"),{chromium}=require("playwright")
const root=path.resolve("../../../../"),read=x=>JSON.parse(fs.readFileSync(x,"utf8")),save=(p,j)=>fs.writeFileSync(p,JSON.stringify(j,null,2)+"\n"),now=()=>new Date().toISOString()
const sizes=[[1440,900],[390,640],[320,480]]
const base="/blind/translate/"
const mime={html:"text/html;charset=utf-8",css:"text/css",js:"application/javascript",mjs:"application/javascript",json:"application/json",svg:"image/svg+xml",png:"image/png",woff2:"font/woff2",txt:"text/plain",jpg:"image/jpeg",webp:"image/webp"}
async function launch(aliases,fn){
 const srv=http.createServer((req,res)=>{
 let pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname),rel=pathname.slice(base.length),name=rel.split('/')[0]
 if(pathname.endsWith('/'))pathname+='index.html'
 let dest=path.resolve(root,'.'+pathname)
 if(!pathname.startsWith(base)||![...aliases,'original'].includes(name)||!dest.startsWith(root+base+name+'/')||!fs.existsSync(dest)||!fs.statSync(dest).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{"Content-Type":mime[dest.split('.').at(-1)]||"application/octet-stream"});fs.createReadStream(dest).pipe(res)
 })
 await new Promise(r=>srv.listen(0,"127.0.0.1",r))
 const origin='http://127.0.0.1:'+srv.address().port
 let browser
 try {
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
 console.log(now(),origin,process.version,require('playwright/package.json').version,browser.version())
 const open=async(width,height)=>{
  const ctx=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1,locale:'en-US',serviceWorkers:"block",acceptDownloads:true,permissions:["clipboard-read","clipboard-write"]})
  await ctx.route("**/*",r=>r.request().url().startsWith(origin+"/")||/^(data|blob):/.test(r.request().url())?r.continue():r.abort())
  ctx.setDefaultTimeout(2200)
  return ctx
 }
 await fn(open,origin+base)
 }finally{await browser?.close();srv.close()}
}
const view=p=>p.evaluate(()=>({width:innerWidth,height:innerHeight,scale:visualViewport.scale,visualWidth:visualViewport.width,visualHeight:visualViewport.height}))
const ui=p=>p.evaluate(()=>[...document.querySelectorAll('input,textarea,button,select,a[href],[role=button],[role=tab],[tabindex],[contenteditable=true],summary')].filter(el=>el.checkVisibility()&&el.getBoundingClientRect().width&&el.getBoundingClientRect().height).map(x=>[x.tagName,x.getAttribute('type')||'', x.getAttribute("aria-label")||x.title||x.placeholder||'',x.innerText||x.value||'',x.disabled?'D':''].join(' ').replace(/\s+/g,' ').trim()))
module.exports={fs,path,read,save,now,sizes,launch,view,ui}

