const {chromium}=require('playwright'), http=require('node:http'), fs=require('node:fs'), path=require('node:path')
const ext={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'}
module.exports=async function run(check, sizes=[[1440,900],[390,640],[320,480]]) {
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost')
  const root=url.pathname.startsWith('/stock/')?'input/product':'site'
  const p=path.join(root,url.pathname.replace(/^\/(stock|paint)\//,'')||'index.html')
  if (!p.startsWith(root+'/')||!fs.existsSync(p))return res.writeHead(404).end()
  res.writeHead(200,{'content-type':ext[path.extname(p)]||'application/octet-stream'})
  fs.createReadStream(p).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port
 let b
 try{
  b=await chromium.launch({headless:true,args:['--disable-gpu']})
  await Promise.all(sizes.map(async ([width,height])=>{
   const mobile=width<700, opt={viewport:{width,height},locale:'en-US',isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,acceptDownloads:true}
   const log=(...args)=>console.log(width,...args)
   async function open(base='paint'){
    const ctx=await b.newContext(opt)
    ctx.setDefaultTimeout(3500)
    await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():(log('outside request',r.request().url()),r.abort()))
    const p=await ctx.newPage(), cdp=await ctx.newCDPSession(p)
    p.on('pageerror',e=>log('ERROR',e.stack))
    p.on('console',e=>{if(e.type()==='error')log('console error',e.text())})
    await p.goto(origin+'/'+base+'/')
    await p.waitForFunction(()=>window.AppConfig?.layer?.id && document.body.classList.contains('loaded'))
    log(base,await p.evaluate(()=>[innerWidth,innerHeight,document.body.scrollWidth,devicePixelRatio,navigator.language,navigator.maxTouchPoints]))
    const hit=async l=>{if(typeof l==='string')l=p.locator(l);await (mobile?l.tap():l.click())}
    const key=async k=>p.keyboard.press(k)
    const shot=async name=>p.screenshot({path:'output/'+name+'-'+width+'.png'})
    const state=()=>p.evaluate(()=>({size:[AppConfig.WIDTH,AppConfig.HEIGHT],zoom:AppConfig.ZOOM,tool:AppConfig.TOOL.name,active:AppConfig.layer.id,layers:AppConfig.layers.map(l=>[l.name,l.visible]),history:[State.action_history_index,State.action_history.length],canvas:document.getElementById('canvas_minipaint').getBoundingClientRect().toJSON()}))
    const drag=async (sel,a,z,y=.5)=>{
      const bb=await p.locator(sel).boundingBox(),yy=bb.y+bb.height*y
      for(let i=0;i<=14;i++){
       let x=bb.x+bb.width*(a+(z-a)*i/14)
       if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x,y:yy,id:0}]})
       else {await p.mouse.move(x,yy);if(!i)await p.mouse.down()}
      }
      if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await p.mouse.up()
      await p.waitForTimeout(90)
    }
    return {ctx,p,hit,key,shot,state,drag}
   }
   try{await check({open,width,height,mobile,log})}catch(e){log('FAILED',e.stack);process.exitCode=1}
  }))
 }finally{if(b)await b.close();server.close()}
}
