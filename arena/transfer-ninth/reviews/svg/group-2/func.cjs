const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path'), http=require('node:http'), util=require('node:util')
const sleep=ms=>new Promise(r=>setTimeout(r,ms)), now=()=>new Date().toISOString(), aliases=['Z02','Z31','Z15','Z26'], sizes=[[1440,900],[390,640],[320,480]], mkdir=f=>fs.mkdirSync(f,{recursive:true}), json=(f,d)=>fs.writeFileSync(f,JSON.stringify(d,null,2)+'\n')
let browser,server,origin,ctx,p,cdp,dir,al,w,h,m,record,log,stage,qn=0
const mime={'.js':'application/javascript','.mjs':'application/javascript','.wasm':'application/wasm','.html':'text/html','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.json':'application/json','.webmanifest':'application/manifest+json'}
async function boot(phase){
 stage=phase
 server=http.createServer((req,res)=>{
  let url=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  if(al&&!url.startsWith('/blind/'))url='/blind/svg/'+al+(url==='/'?'/index.html':url)
  const canServe=aliases.concat(phase==='visual'?[]:['original']).some(a=>url.startsWith('/blind/svg/'+a+'/'))
  const f=path.resolve('../../../..','.'+url)
  if(!canServe || !fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 origin='http://127.0.0.1:'+server.address().port
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
 json(phase+'-environment.json',{startedAt:now(),origin,node:process.version,playwright:require("playwright/package.json").version,chromium:browser.version()})
}
async function end(){if(browser)await browser.close();if(server)await new Promise(r=>server.close(r))}
async function fresh(){
 let c=await browser.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true})
 await c.route('**/*',route=>{let u=new URL(route.request().url());return (u.origin===origin||['data:','blob:','file:'].includes(u.protocol))?route.continue():route.abort()})
 c.setDefaultTimeout(2200)
 return c
}
async function view(page=p){return page.evaluate(()=>({innerWidth,innerHeight,scale:visualViewport.scale,width:visualViewport.width,height:visualViewport.height,scrollX,scrollY}))}
async function visible(page=p){return (await page.locator('body').ariaSnapshot()).slice(0,4000)}
async function focus(){return await p.evaluate(()=>{let n=document.activeElement,r=n.getBoundingClientRect();return [n.localName,n.getAttribute('role'),n.getAttribute('aria-label'),n.title,n.placeholder,n.innerText?.slice(0,60),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]})}
function note(...x){log.push([now(),...x]);fs.appendFileSync(dir+'/actions.jsonl',JSON.stringify(log.at(-1))+'\n')}
async function pageStart(url){
 p=await ctx.newPage();cdp=await ctx.newCDPSession(p);note('open',url)
 await p.goto(url,{waitUntil:'load',timeout:20000});await wait(3400)
}
async function start(a,i,suffix=''){
 if(ctx)await ctx.close()
 al=a;[w,h]=sizes[i];m=i!==0;dir=[stage,al,w+'x'+h,suffix].filter(Boolean).join('/');mkdir(dir);log=[]
 record={startedAt:now(),configuredViewport:{width:w,height:h,isMobile:m,hasTouch:m,deviceScaleFactor:1},steps:[]}
 ctx=await fresh();await pageStart(origin+'/blind/svg/'+al+'/index.html')
 record.actualViewport=await view()
}
async function wait(ms){note('wait',ms);await sleep(ms)}
async function shot(n,page=p){await page.screenshot({path:dir+'/'+n+'.png',fullPage:false,timeout:10000});note('screenshot',n)}
async function step(i,ms,observation='',status='observed',page=p){
 const t=Date.now();await wait(ms);let delay=Date.now()-t
 let state='SV'+i;await shot(state,page)
 record.steps.push({step:i,state,status,screenshot:state+'.png',waitMs:delay,observation,viewport:await view(page),at:now()});json(dir+'/observed.json',record)
}
async function key(k){note('key',k);await p.keyboard.press(k)}
async function type(t){note('type',t);await p.keyboard.type(t,{delay:45})}
async function tabs(n=1,k='Tab'){let res=[];for(let i=0;i<n;i++){await key(k);let f=await focus();note('focus',f);res.push(f)}return res}
async function hit(x,y,ms=400){note(m?'touch':'click',x,y);if(m)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);await wait(ms)}
async function drag(x,y,X,Y,ms=1100){
 note(m?'touchDrag':'mouseDrag',x,y,X,Y,8)
 if(m){let send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1,radiusX:1,radiusY:1}]})
 await send('touchStart',x,y);await sleep(60)
 for(let i=1;i<=8;i++){await send('touchMove',x+(X-x)*i/8,y+(Y-y)*i/8);await sleep(45)}
 await send('touchEnd')
 }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(X,Y,{steps:8});await p.mouse.up()}
 await wait(ms)
}
async function commandService(phase){
 await boot(phase)
 try{
 for(let i=0;i<30000;i++){
  if(fs.existsSync(phase+'.job')){
   let fn=fs.readFileSync(phase+'.job','utf8').trim(); fs.unlinkSync(phase+'.job')
   let out=[],info=(...a)=>out.push(util.format(...a));let job=fs.readFileSync(fn,'utf8')
   try{await eval('(async()=>{'+job+'\n})()')}catch(e){info(e.stack)}
   fs.writeFileSync(fn+'.out',out.join('\n')+'\n')
   if(job.startsWith('//STOP'))break
  }else await sleep(120)
 }
 }finally{await end();console.log('closed',now())}
}
commandService(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1})

