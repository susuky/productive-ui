const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright')
const P=path.resolve(process.argv[2]||path.join(__dirname,'../..')),R=path.join(P,'review/group-2')
const join=path.join, now=()=>new Date().toISOString(), read=f=>JSON.parse(fs.readFileSync(f,'utf8')), write=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n')
const aliases=read(join(P,'comparison.json')).groups.find(g=>g.group===2).entries.map(e=>e.alias)
const sizes=[[1440,900],[390,640],[320,480]]
async function run(test){
 const server=http.createServer((req,res)=>{
  let s=new URL(req.url,'http://127.0.0.1').pathname.slice(1)
  if(!aliases.includes(s.split('/')[0])||s.includes('..')||!fs.existsSync(join(P,s))||!fs.statSync(join(P,s)).isFile())return res.writeHead(404).end()
  res.setHeader('content-type',({'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.html':'text/html','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff','.svg':'image/svg+xml','.png':'image/png'})[path.extname(s)]||'application/octet-stream')
  fs.createReadStream(join(P,s)).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const origin='http://127.0.0.1:'+server.address().port
 let b
 try{
 b=await chromium.launch({headless:true})
 await test(async(a,[width,height],o,client='sender')=>{
  const phone=width!==1440
  const settings={viewport:{width,height},isMobile:phone,hasTouch:phone,locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',acceptDownloads:true}
  const context=await b.newContext(settings)
  let p=await context.newPage()
  p.setDefaultTimeout(2200)
  const log=(event,data)=>o.actions.push({at:now(),client,event,...data})
  p.on('dialog',async d=>{log('dialog',{message:d.message(),action:'accept'});await d.accept()})
  p.on('pageerror',e=>o.browserErrors.push({client,error:String(e)}))
  p.on('console',e=>{if(e.type()==='error')o.browserErrors.push({client,error:e.text()})})
  await context.route('**/*',r=>{let url=r.request().url();if(new URL(url).origin===origin)return r.continue()
  log('blocked external request',{url});return r.abort()})
  await p.goto(origin+'/'+a+'/index.html')
  await p.evaluate(()=>document.fonts.ready)
  const vp=await p.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale,dpr:devicePixelRatio}))
  o.contexts.push({at:now(),client,origin,settings,vp,chromium:b.version()})
  const cdp=await context.newCDPSession(p)
  async function swipe(x,y,z,t,n=12){
   const steps=[]
   for(let i=0;i<=n+1;i++){
    let type=i===0?'touchStart':i===n+1?'touchEnd':'touchMove'
    let touchPoints=i===n+1?[]:[{x:Math.round(x+(z-x)*i/n),y:Math.round(y+(t-y)*i/n),id:1}]
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});steps.push({at:now(),type,touchPoints})
    await p.waitForTimeout(i===n?120:18)
   }
   log('swipe',{steps});await p.waitForTimeout(230)
  }
  async function tap(x,y,target){
   x=Math.round(x);y=Math.round(y)
   if(!(x>=0&&x<width&&y>=0&&y<height))throw Error('Outside '+target)
   if(phone)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
   log(phone?'touchStart→touchEnd':'mouse.click',{target,x,y})
   await p.waitForTimeout(125)
  }
  async function reopen(){
    const url=p.url()
    await p.close();log('closed tab',{url})
    p=await context.newPage()
    p.setDefaultTimeout(2200)
    p.on('pageerror',e=>o.browserErrors.push({client,error:String(e)}))
    p.on('console',e=>{if(e.type()==='error')o.browserErrors.push({client,error:e.text()})})
    await p.goto(url)
    await p.evaluate(()=>document.fonts.ready)
    log('opened new tab in same context',{url,vp:await p.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale,dpr:devicePixelRatio}))})
    return p
  }
  return {context,p,log,swipe,tap,phone,reopen}
 })
 }finally{await b?.close();server.closeAllConnections();server.close()}
}
module.exports={P,R,read,write,join,now,aliases,sizes,run}
