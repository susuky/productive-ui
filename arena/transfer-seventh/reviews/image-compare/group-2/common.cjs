const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright')
const base=path.resolve(process.argv[2]||path.resolve(__dirname,'../..')), dest=path.resolve(base,'review/group-2')
const aliases=['W08','W01','W35','W22'],sizes=['1440x900','390x640','320x480'], draft=path.join(base,'fixtures/harbor-draft.json'), sample=path.join(base,'fixtures/harbor.png')
const selectors={
 W08:['proof-access','proof-access','resume','proof-images','proof-line svg','save-proof','export-split','repin','mode'],
 W01:['proof-open','proof-open','proof-edit','proof-bitmap','proof-grip','proof-save','proof-export','proof-replace','mode'],
 W35:['proof-pin','proof-compare','proof-back','proof-paper','proof-divider > span','proof-save','proof-export','proof-replace','view'],
 W22:['proof-pin','proof-review','proof-back','proof-image','proof-divider','proof-project','proof-png','proof-replace','view']
}
const save=(s,d)=>fs.writeFileSync(s,JSON.stringify(d,null,2)+'\n')
async function launch(fn){
 const server=http.createServer((req,res)=>{
  let f=path.join(base,decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname))
  const ext=path.extname(f)
  fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end();return}
   res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.ico':'image/x-icon','.wasm':'application/wasm'})[ext]||'application/octet-stream'});res.end(d)})
 })
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 const origin='http://127.0.0.1:'+server.address().port
 let browser
 try{browser=await chromium.launch({headless:true}); await fn(browser,origin)}
 finally{await browser?.close();await new Promise(done=>server.close(done))}
}
async function client(browser,origin,product,size,folder,label){
 const [width,height]=size.split('x').map(Number),touch=width<1000, dir=path.join(dest,folder), settings={viewport:{width,height},locale:'en-US',isMobile:touch,hasTouch:touch,deviceScaleFactor:1,serviceWorkers:'block',acceptDownloads:true}
 fs.mkdirSync(dir,{recursive:true})
 const c=await browser.newContext(settings),p=await c.newPage(),cdp=await c.newCDPSession(p), rec={product,size,label,settings,origin,browser:browser.version(),started:new Date().toISOString(),actions:[],snapshots:[],downloads:[],errors:[],blockedRequests:[]}
 const file=name=>path.join(dir,name), relative=f=>path.relative(dest,f), log=(action,data={})=>rec.actions.push({utc:new Date().toISOString(),action,...data})
 p.setDefaultTimeout(2200)
 p.on('pageerror',e=>rec.errors.push([new Date().toISOString(),'pageerror',e.message]))
 p.on('console',m=>{if(m.type()==='error')rec.errors.push([new Date().toISOString(),'console',m.text().slice(0,300)])})
 await c.route('**/*',r=>{let u=r.request().url(); if(new URL(u).origin===origin)return r.continue();rec.blockedRequests.push(u.slice(0,200));return r.abort()})
 const events=[]
 await p.exposeFunction('recordTrustedG2',d=>events.push(d))
 await p.addInitScript(()=>{for(let t of ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','mousedown','mousemove','mouseup','click','keydown','keyup','change'])window.addEventListener(t,e=>{if(!e.isTrusted)return;let a=e.changedTouches?.[0]||e;window.recordTrustedG2([performance.timeOrigin+e.timeStamp,e.type,e.pointerType||'',e.target.id||e.target.className?.baseVal||String(e.target.className||'').slice(0,80),a.clientX,a.clientY,e.key,e.buttons,e.pointerId,e.pressure])},{capture:true,passive:true})})
 const wait=ms=>p.waitForTimeout(ms), loc=q=>typeof q==='string'?p.locator(q):q,txt=s=>p.getByText(s,{exact:true}).filter({visible:true}).first()
 const [pin,compare,back,art,grip,project,split,replace,attr]=selectors[product]||[]
 let ui={pin:'#'+pin,compare:'#'+compare,back:'#'+back,art:'#'+art,grip:'#'+grip,project:'#'+project,split:'#'+split,replace:'#'+replace,mode:name=>'button[data-'+attr+'="'+name+'"]'}
 async function press(q,note=''){let t=loc(q);log(touch?'tap':'click',{control:t.toString(),note});await(touch?t.tap():t.click());await wait(85)}
 async function key(k){log('key',{k});await p.keyboard.press(k);await wait(110)}
 async function drag(start,end,n=15,checkpoint=null){
  let path=Array.from({length:n+1},(_,i)=>({x:start.x+(end.x-start.x)*i/n,y:start.y+(end.y-start.y)*i/n}))
  log('drag',{path,input:touch?'CDP Input.dispatchTouchEvent':'Playwright mouse'})
  if(touch){
   let emit=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{...pt,id:1,radiusX:1,radiusY:1,force:0.5}]:[]})
   await emit('touchStart',path[0]);for(let i=1;i<=n;i++){await emit('touchMove',path[i]);if(checkpoint&&i===n/2)await snap(checkpoint)};await emit('touchEnd')
  }else{
   await p.mouse.move(start.x,start.y);await p.mouse.down();for(let i=1;i<=n;i++){await p.mouse.move(path[i].x,path[i].y);if(checkpoint&&i===n/2)await snap(checkpoint)};await p.mouse.up()
  }
  await wait(135)
 }
 const bounds=async q=>{let r=await loc(q).boundingBox();if(!r)throw Error('No box '+String(q));return r}
 async function brush(){
  let current=await p.evaluate(()=>[document.querySelector('#brush')?.className,document.querySelector('#main_color')?.value,document.querySelector('#color_hex')?.value,document.querySelector('#left_mobile_menu_button')?.title])
  log('Brush selection at canvas',{current})
  if(touch)await press('#left_mobile_menu_button')
  await press('#brush')
  if(touch){let over=await p.evaluate(()=>{let r=document.querySelector('#canvas_minipaint_background').getBoundingClientRect();return document.elementFromPoint(r.x+r.width*.1,r.y+r.height/2)?.closest('#tools_container,#tools')?.id});if(over||await p.locator('.sidebar_left.active').count())await press('#left_mobile_menu_button')}
 }
 async function settle(){
  const t=Date.now();let obstruction=[]
  do{
   await wait(180)
   obstruction=await p.evaluate(()=>[...document.querySelectorAll('[role=status],.alertify-notifier,.alertify-logs,.alertify-log,.ajs-message,.alertify-logs>*,.alertify-logs .show')].filter(e=>e.innerText.trim().length&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>0).map(e=>[e.id,e.className,e.innerText.slice(0,100)]))
  }while(obstruction.length&&Date.now()-t<7200)
  log('natural wait',{waitMs:Date.now()-t,obstruction})
 }
 async function draw(y,x1=.1,x2=.9){
  let r=await bounds('#canvas_minipaint_background'),pos=x=>({x:r.x+r.width*x,y:r.y+r.height*y})
  log('stroke',{bounds:r,y,x1,x2});await drag(pos(x1),pos(x2))
 }
 async function divide(x,checkpoint=null){
  let r=await bounds(ui.art),g=await bounds(ui.grip),y=g.y+g.height/2
  let a={x:g.x+g.width/2,y},b={x:r.x+r.width*x,y}
  log('divider',{slider:await p.locator('[role=slider]:visible').last().getAttribute('aria-valuenow'),art:r,grip:g,start:a,end:b});await drag(a,b,10,checkpoint)
 }
 async function snap(name){
  await wait(100)
  let data=await p.evaluate(()=>{
   const $=s=>document.querySelector(s),el=e=>e&&[e.id,e.className,e.innerText?.slice(0,100),e.getBoundingClientRect().toJSON(),e.getAttribute('aria-valuenow'),e.getAttribute('aria-pressed')]
   return {css:[innerWidth,innerHeight],viewport:[visualViewport.width,visualViewport.height,visualViewport.scale],dpr:devicePixelRatio,scroll:[scrollX,scrollY],layers:[...document.querySelectorAll('button.visibility')].map(b=>({name:b.parentElement.querySelector('.layer_name')?.innerText,active:b.parentElement.classList.contains('active'),visible:b.classList.contains('visible'),id:b.dataset.id})),tool:document.querySelector('#tools_container .active,#tools .active,.sidebar_left .item.active')?.id,hex:document.querySelector('#color_hex')?.value,focus:el(document.activeElement),visible:document.body.innerText.slice(0,2200),nodes:[...document.querySelectorAll('#canvas_minipaint_background,#canvas_minipaint,.layer,#layers_container,[role=status],.alertify-notifier,.alertify-logs,.alertify-log,[role=slider],#proof-art,#proof-paper,#proof-images,[data-mode],[data-view],dialog[open]')].filter(e=>e.getClientRects().length>0).map(el)}
  })
  let f=file(name+'.png');await p.screenshot({path:f,timeout:10000});rec.snapshots.push({utc:new Date().toISOString(),file:relative(f),...data});log('snapshot',{name});flush()
 }
 async function choose(control,filename){
  let [picker]=await Promise.all([p.waitForEvent('filechooser',{timeout:4000}),press(control)])
  log('native filechooser',{file:path.relative(base,filename)});await picker.setFiles(filename);await wait(400)
 }
 async function menu(...names){for(let s of names)await press(txt(s))}
 async function open(filename,quick=false){
  if(quick&&['W35','W22'].includes(product))await choose('#proof-open',filename)
  else {await menu('File','Open');await choose(txt('Open File'),filename)}
 }
 async function download(name,control){
  const [d]=await Promise.all([p.waitForEvent('download',{timeout:5000}),typeof control==='function'?control():press(control)])
  const f=file(name+'-'+d.suggestedFilename());await d.saveAs(f)
  rec.downloads.push({key:name,path:relative(f),suggested:d.suggestedFilename(),bytes:fs.statSync(f).size});log('native download',{name,file:relative(f)});flush();return f
 }
 const visible=async q=>loc(q).isVisible(),backIf=async()=>{if(await visible(ui.back))await press(ui.back)},compareIf=async()=>{if(!await visible(ui.back))await press(ui.compare)}
 function flush(){save(file(label+'.json'),rec);fs.writeFileSync(file(label+'.events.jsonl'),events.map(e=>JSON.stringify(e)).join('\n')+'\n')}
 async function close(){rec.ended=new Date().toISOString();await c.close();flush()}
 await p.goto(origin+'/'+product+'/index.html',{waitUntil:'load',timeout:20000});await wait(500)
 rec.actual=await p.evaluate(()=>({css:[innerWidth,innerHeight],scale:visualViewport.scale,dpr:devicePixelRatio,language:navigator.language,touch:navigator.maxTouchPoints,viewport:document.querySelector('meta[name=viewport]')?.content}))
 return {c,p,cdp,product,size,touch,rec,dir,ui,file,log,loc,txt,press,key,wait,drag,bounds,brush,settle,draw,divide,snap,choose,open,download,menu,visible,backIf,compareIf,flush,close}
}
module.exports={base,dest,aliases,sizes,draft,sample,launch,client,save,fs,path}
