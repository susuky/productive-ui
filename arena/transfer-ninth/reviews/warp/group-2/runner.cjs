const fs=require('node:fs'), http=require('node:http'), path=require('node:path'), {chromium}=require('playwright'),{inspect}=require('node:util')
const browserPath='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', now=()=>new Date().toISOString(), wait=ms=>new Promise(r=>setTimeout(r,ms)), root=path.resolve('../..'), allowed=['Z08','Z18','Z06','Z30']
const orig=f=>path.join(root,'original',f), server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname), rel=pathname.replace(/^\/blind\/warp\//,''), full=path.resolve(root,rel)
 if(!pathname.startsWith('/blind/warp/')||!allowed.includes(rel.split('/')[0])||!full.startsWith(root+'/')||!fs.existsSync(full)||!fs.statSync(full).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.csv':'text/csv'})[path.extname(full)]||'application/octet-stream')
 fs.createReadStream(full).pipe(res)
})
let origin,browser,ctx,p,cdp,alias,w,h,dir,record,mobile,session=0,phase='visual',stop=false
function emit(...data){fs.appendFileSync('response',data.map(x=>typeof x=='string'?x:inspect(x,{depth:6,maxArrayLength:150,breakLength:160})).join(' ')+'\n')}
function save(f,data){fs.writeFileSync(f,JSON.stringify(data,null,2)+'\n')}
function log(action,details){fs.appendFileSync(dir+'/actions.jsonl',JSON.stringify({at:now(),session,action,details})+'\n')}
const getVP=()=>p.evaluate(()=>({width:innerWidth,height:innerHeight,scale:visualViewport.scale,devicePixelRatio}))
const aria=async()=>p.locator('body').ariaSnapshot(), show=async()=>emit(await aria()), view=async()=>p.locator('body').innerText()
const vis=l=>l.filter({visible:true}), role=(r,name)=>vis(p.getByRole(r,{name,exact:typeof name==='string'})), btn=name=>role('button',name), label=name=>vis(p.getByLabel(name,{exact:typeof name==='string'})), txt=t=>vis(p.getByText(t,{exact:typeof t==='string'}))
const desc=async l=> (await l.ariaSnapshot({depth:1})).split('\n')[0], focused=()=>p.locator(':focus')
async function page(){
 p=await ctx.newPage();p.setDefaultTimeout(2000);cdp=await ctx.newCDPSession(p)
 p.on('dialog',async d=>{log('dialog',[d.type(),d.message()]);await d.accept()})
 await p.goto(origin+'/blind/warp/'+alias+'/index.html');await wait(250);log('open',await getVP())
}
async function fresh(){
 if(ctx)await ctx.close()
 session++
 ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile,acceptDownloads:true,locale:'en-US',permissions:['clipboard-read','clipboard-write'],deviceScaleFactor:1,serviceWorkers:'block'})
 await ctx.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())
 log('new context');await page()
}
async function reopen(){await p.close();log('reopen');await page()}
async function start(a,width){
 alias=a; w=width; h=({1440:900,390:640,320:480})[w];mobile=w!==1440;dir=phase+'/'+a+'/'+w+'x'+h;fs.mkdirSync(dir,{recursive:true})
 record={startedAt:now(),configuredViewport:{width:w,height:h,isMobile:mobile,hasTouch:mobile},steps:[]}
 await fresh();record.actualViewport=await getVP();if(phase=='visual')await snap(1,'首次進入，未選檔。', 'observed',1000)
}
async function shot(file){await p.screenshot({path:dir+'/'+file+'.png'});log('screenshot',file)}
async function snap(step,observation,status='observed',ms=3500){
 const state='WV'+step
 await wait(ms);await shot(state)
 record.steps.push({step,state,status,screenshot:state+'.png',waitMs:ms,observation,at:now(),actualViewport:await getVP()});save(dir+'/observed.json',record)
 emit(dir,state,status)
}
async function key(k){log('key',k);await p.keyboard.press(k)}
async function drag(x,y,endX,endY){
 log('swipe',[x,y,endX,endY])
 for(let i=0;i<=12;i++){
   await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:x+(endX-x)*i/12,y:y+(endY-y)*i/12}]})
   await wait(18)
 }
 await wait(70);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(300)
}
async function gotoControl(l,reverse=false){
 if(typeof l==='string')l=btn(l)
 await l.waitFor({state:'visible'});const n=await desc(l);log('target',n)
 if(mobile){
  for(let i=0;i<20;i++){
   const b=await l.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2,{width,height}=await getVP()
   if(x>=0&&x<=width&&y>0&&y<height&&await l.evaluate(el=>{let r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}))return l
   let sx=Math.max(15,Math.min(width-15,x))
   if(x<0||x>width)await drag(x>width?width*.8:width*.2,Math.max(20,Math.min(height-20,y)),x>width?width*.2:width*.8,Math.max(20,Math.min(height-20,y)))
   else if(y>height/2)await drag(sx,height*.78,sx,height*.78-Math.min(.53*height,y-.46*height))
   else await drag(sx,height*.25,sx,height*.25+Math.min(.5*height,.52*height-y))
  }
  throw Error('control unreachable '+n)
 }
 for(let i=0;i<125;i++){
  if(await l.evaluate(el=>el===document.activeElement)){log('focus',{name:n,tabs:i,reverse});return l}
  await p.keyboard.press(reverse?'Shift+Tab':'Tab')
 }
 throw Error('No keyboard focus '+n)
}
async function act(l,rev=false,k='Enter'){
 l=await gotoControl(l,rev)
 if(mobile){log('tap',await desc(l));await l.tap({timeout:1200})}else await key(k)
 await wait(180)
}
async function set(l,v,commit='Tab',rev=false){
 l=await gotoControl(l,rev)
 if(mobile){log('tap input',await desc(l));await l.tap()}
 await key('Control+a');log('type',String(v));await p.keyboard.type(String(v),{delay:40});if(commit)await key(commit);await wait(200)
}
async function choose(l,f,rev=false){
 const event=p.waitForEvent('filechooser',{timeout:18000}).catch(()=>null)
 await act(l,rev);const chooser=await event;if(!chooser)throw Error('picker did not open')
 log('select file',f);await chooser.setFiles(f);await wait(450)
}
async function download(l,folder='handoff',rev=false){
 const event=p.waitForEvent('download',{timeout:18000}).catch(()=>null)
 await act(l,rev);const file=await event;if(!file)throw Error('download did not start')
 const dst=path.resolve(dir,folder,file.suggestedFilename());await file.saveAs(dst);log('download',dst);emit(dst);return dst
}
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port
 browser=await chromium.launch({executablePath:browserPath,headless:true,args:['--disable-gpu']})
 console.log(now(),origin,browser.version())
 while(!stop){
 if(!fs.existsSync('command')){await wait(75);continue}
 const code=fs.readFileSync('command','utf8');fs.unlinkSync('command');fs.writeFileSync('response','')
 fs.appendFileSync('batches.jsonl',JSON.stringify({time:now(),code})+'\n')
 try{await eval('(async()=>{'+code+'\n})()')}catch(e){emit(e.stack);if(dir)log('attempt error',e.message)}
 fs.writeFileSync('ready',now())
 }
 await browser.close();server.close();console.log(now(),'closed')
}
run().catch(e=>{console.error(e);process.exit(1)})
