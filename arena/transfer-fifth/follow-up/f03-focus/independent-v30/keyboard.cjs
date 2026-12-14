'use strict'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const http=require('node:http'),{chromium}=require('playwright')
const now=()=>new Date().toISOString(),start=now()
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const save=(fn,obj)=>fs.writeFileSync(fn,JSON.stringify(obj,null,2)+'\n')
const resolutions=[[1440,900],[390,640],[320,480]]
async function web(root){
 const m={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.webp':'image/webp','.woff2':'font/woff2','.mjs':'text/javascript','.wasm':'application/wasm','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.md':'text/markdown; charset=utf-8','.gif':'image/gif'}
 root=path.resolve(root)
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost'),nm=decodeURIComponent(u.pathname)
  const f=path.resolve(root,'.'+nm+(nm.endsWith('/')?'index.html':''))
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(err,buf)=>{
    if(err){res.writeHead(404);return res.end('not found')}
    res.writeHead(200,{'Content-Type':m[path.extname(f)]||'application/octet-stream'});res.end(buf)
  })
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 return {url:'http://127.0.0.1:'+server.address().port,close:()=>{server.close();server.closeAllConnections()}}
}
async function open(width,height){
 const mobile=width<800
 const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile,acceptDownloads:true})
 const p=await context.newPage(),cdp=await context.newCDPSession(p),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3500)
 const press=k=>p.keyboard.press(k)
 const tap=async(x,y)=>mobile?p.touchscreen.tap(x,y):p.mouse.click(x,y)
 const swipe=async(x,y,toY)=>{
  const act=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  await act('touchStart',y)
  for(let i=1;i<=12;i++){await act('touchMove',Math.round(y+(toY-y)*i/12));await wait(20)}
  await wait(90);await act('touchEnd');await wait(420)
 }
 const enter=async(url)=>{await p.goto(url,{waitUntil:'load'});await wait(320)}
 const frame=async()=>p.evaluate(()=>({url:location.href,title:document.title,css:[innerWidth,innerHeight],visual:[visualViewport.width,visualViewport.height],page:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],scroll:[scrollX,scrollY],deviceScaleFactor:devicePixelRatio,locale:navigator.language,touch:navigator.maxTouchPoints,active:[document.activeElement.tagName,document.activeElement.getAttribute('aria-label'),document.activeElement.textContent?.trim().slice(0,75)],time:new Date().toISOString()}))
 const ui=async(sel='button,a,input,select,textarea,summary,[role="button"],[role="tab"],[tabindex],h1,h2,h3',all=false)=>p.evaluate(({sel,all})=>[...document.querySelectorAll(sel)].flatMap(e=>{
  let r=e.getBoundingClientRect(),{x,y,width:w,height:h}=r
  if(w<1||h<1||!all&&(y+h<=0||y>=innerHeight||x+w<=0||x>=innerWidth))return []
  const cs=getComputedStyle(e)
  if(cs.visibility==='hidden'||cs.display==='none')return []
  return [[e.tagName,e.getAttribute('aria-label')||e.getAttribute('title')||e.innerText?.trim().slice(0,75)||e.value?.slice?.(0,75)||'',...[x,y,w,h].map(Math.round),e.href?.replace(location.origin,'')||e.getAttribute('aria-selected')||'']]
 }),{sel,all})
 const snap=async(dest)=>{await wait(180);const data=await frame();await p.screenshot({path:dest+'.png'});return data}
 return {p,mobile,context,press,tap,swipe,enter,frame,ui,snap,errors,close:()=>context.close()}
}

async function active(t){return t.p.evaluate(()=>{
 let n=document.activeElement, a=[]
 while(n){a.push([n.tagName,n.getAttribute('aria-label')||n.getAttribute('title')||n.innerText?.trim()?.slice(0,22)||'',n.value||'']);n=n.shadowRoot?.activeElement}
 return a
})}

let browser
async function keyboard(){
 const started=now(),srv=await web(process.argv[2]||path.join(__dirname,'../reviewed-v30/site')), out=process.argv[3]||path.join(__dirname,'focus-'+Date.now())
 fs.mkdirSync(out,{recursive:true})
 try{
 browser=await chromium.launch({headless:true,args:['--host-resolver-rules=MAP ui-review.test 127.0.0.1','--no-proxy-server']})
 const records=[]
 for(const [variant,keys] of Object.entries({reverse:['Shift+Tab','Enter','Escape','Escape'],direct:['Tab','Tab','Tab','Enter'],back:['Tab','Shift+Tab','Shift+Tab','Enter'],cycle:['Tab','Tab','Tab','Tab','Shift+Tab','Enter']})){
  const t=await open(1440,900)
  await t.enter(srv.url.replace('127.0.0.1','ui-review.test')+'/index.html')
  for(const key of ['entry',...keys]){
   if(key!=='entry')await t.press(key)
   await wait(250)
   const r={at:now(),variant,key,focus:await active(t),dialog:await t.p.getByRole('dialog').count(),menu:await t.p.getByRole('menu').count()}
   if(key==='Enter'||key==='Shift+Tab')await t.p.screenshot({path:path.join(out,variant+'-'+key+'.png')})
   records.push(r);console.log(JSON.stringify(r))
  }
  await t.close()
 }
 const finished=now()
 save(path.join(out,'keys.json'),{started,finished,elapsed_seconds:(Date.parse(finished)-Date.parse(started))/1000,records})
 }finally{await browser?.close();srv.close()}
}
keyboard().catch(e=>{console.error(e);process.exitCode=1})