const {chromium}=require('playwright')
const fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const dst=(...pieces)=>path.resolve(__dirname,...pieces)
const doc=path.resolve('docs'), apps={s:'subtitle-studio',f:'fairshare',g:'area-studio'}
const sample=(a,file)=>path.resolve(doc,'apps',apps[a],file)
const save=(f,obj)=>fs.writeFileSync(dst(f),typeof obj==='string'?obj:JSON.stringify(obj,null,2))
const read=f=>fs.readFileSync(dst(f),'utf8')
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.webmanifest':'application/manifest+json','.srt':'application/x-subrip','.vtt':'text/vtt','.json':'application/json','.webm':'video/webm','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf','.csv':'text/csv','.woff2':'font/woff2','.ico':'image/x-icon','.txt':'text/plain'}
async function run(fn){
 const server=http.createServer((req,res)=>{
  const url=decodeURI(new URL(req.url,'http://localhost').pathname)
  const file=path.resolve(doc,'.'+url+(url.endsWith('/')?'index.html':''))
  if (!file.startsWith(doc+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()) {res.writeHead(404);res.end();return}
  const size=fs.statSync(file).size
  const h={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes'}
  const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  const start=m?+m[1]:0,end=m&&m[2]?Math.min(+m[2],size-1):size-1
  if(m)h['Content-Range']='bytes '+start+'-'+end+'/'+size
  res.writeHead(m?206:200,{...h,'Content-Length':end-start+1})
  if(req.method==='HEAD')res.end()
  else fs.createReadStream(file,{start,end}).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const base='http://127.0.0.1:'+server.address().port
 let browser
 try{
  browser=await chromium.launch()
  const pages=[]
  const start=async(a,w=1440,h=({1440:900,390:844,320:568})[w],file='index.html')=>{
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<600,isMobile:w<600,deviceScaleFactor:1,acceptDownloads:true,locale:'en-US'})
   const p=await ctx.newPage()
   p.setDefaultTimeout(3400)
   const events=[]
   p.on('pageerror',e=>events.push({type:'error',text:e.message}))
   p.on('dialog',async d=>{events.push({type:'dialog',text:d.message()}); await d.accept()})
   p.on('download',d=>events.push({type:'download',name:d.suggestedFilename()}))
   p.on('response',r=>{if(r.status()>=400) events.push({type:'HTTP',status:r.status(),url:r.url()})})
   pages.push({a,w,h,file,events})
   const url=base+'/apps/'+apps[a]+'/'+file
   const role=(r,name)=>p.getByRole(r,{name,exact:typeof name==='string'})
   const btn=name=>role('button',name)
   const txt=name=>p.getByText(name,{exact:typeof name==='string'})
   const at=async el=>{if(typeof el==='string'|| el instanceof RegExp)el=btn(el);return w<600?el.tap():el.click()}
   const key=k=>p.keyboard.press(k)
   const wait=(t=200)=>p.waitForTimeout(t)
   const snap=async (name,fullPage=false)=>{
    await wait(125)
    const state=await p.evaluate(()=>({url:location.href,sw:!!navigator.serviceWorker?.controller,screen:[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,scrollX,scrollY],text:document.body.innerText,controls:[...document.querySelectorAll('input,textarea,button,select,summary,a,video,canvas,[role="button"],[tabindex]')].filter(e=>e.type==='file'||e.getBoundingClientRect().width).map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,id:e.id||undefined,type:e.type,role:e.getAttribute('role')||undefined,name:e.getAttribute('aria-label')||e.title||e.innerText?.slice(0,120)||e.placeholder||undefined,labels:e.labels?[...e.labels].map(l=>l.innerText):undefined,value:e.value||undefined,disabled:e.disabled||undefined,box:[r.x,r.y,r.width,r.height].map(Math.round)}})}))
    save(name+'.json',{...state,events:[...events],aria:await p.locator('body').ariaSnapshot()})
    await p.screenshot({path:dst(name+'.png'),fullPage})
    return state
   }
   const dl=async(el,name)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:12500}),at(el)]);await d.saveAs(dst(name));return d.suggestedFilename()}
   await p.goto(url);await wait()
   return {p,ctx,url,role,btn,txt,at,key,wait,snap,dl,events,w,h,a}
  }
  await fn({browser,start,base,pages})
 } finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
module.exports={run,save,read,sample,dst,apps}
