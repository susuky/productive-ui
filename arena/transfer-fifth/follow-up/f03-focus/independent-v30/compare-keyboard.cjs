'use strict'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const http=require('node:http'),{chromium}=require('playwright')
const now=()=>new Date().toISOString(),start=now()
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const save=(fn,obj)=>fs.writeFileSync(fn,JSON.stringify(obj,null,2)+'\n')
const resolutions=[[1440,900]]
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
async function center(t,l){
 let b=await l.boundingBox();if(!b)throw new Error('Missing '+l)
 const x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2),vp=t.p.viewportSize()
 if(x<0||x>=vp.width||y<0||y>=vp.height)throw new Error('outside '+l+' '+JSON.stringify(b))
 return [x,y]
}
async function touch(t,l){return t.tap(...await center(t,l))}
async function drag(t,l,dx,dy){
 const [x,y]=await center(t,l),cdp=await t.context.newCDPSession(t.p)
 const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 await send('touchStart',x,y);await wait(180)
 for(let i=1;i<=10;i++){await send('touchMove',x+Math.round(dx*i/10),y+Math.round(dy*i/10));await wait(26)}
 await wait(100);await send('touchEnd');await wait(260);await cdp.detach()
}
async function geo(t){return t.p.evaluate(()=>[...document.querySelectorAll('#berry,#turquoise,#gold')].map(e=>[e.id, e.getAttribute('fill'), ...['x','y','width','height'].map(k=>+e.getBoundingClientRect()[k].toFixed(2))]))}
const by=(t,role,name)=>t.p.getByRole(role,{name,exact:true})
const OK=t=>by(t,'button','OK'),Cancel=t=>by(t,'button','Cancel'),cb=t=>t.p.getByRole('dialog').getByRole('checkbox'),sel=t=>t.p.getByRole('dialog').getByRole('combobox')
const menu=t=>t.p.getByRole('button',{name:/logo SVG-Edit/}),item=(t,re)=>t.p.getByRole('menuitem',{name:re})
async function menuTap(t,re){await touch(t,menu(t));await wait(150);await touch(t,item(t,re));await wait(160)}

const DEFAULT_ROOT=path.join(__dirname,'../reviewed-v29/site'), entry=u=>u.replace('127.0.0.1','ui-review.test')+'/index.html'
const parse=fn=>JSON.parse(cp.execFileSync('python3',['-c',String.raw`import xml.etree.ElementTree as ET, sys, json, re
root = ET.parse(sys.argv[1]).getroot()
shapes = {}
for e in root.iter():
    t=e.tag.split('}')[-1]
    if t in ('path','rect','circle'):
        a=dict(e.attrib)
        if t=='path':
            pts=[]
            x,y=0,0
            for c,p,q in re.findall(r"([MmLl])\s*(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)", a['d']):
                x,y=(float(p),float(q)) if c.isupper() else (x+float(p), y+float(q))
                pts.append([x,y])
            a['vertices']=pts
        shapes[a['id']]=a
print(json.dumps(dict(root=root.tag, dimensions=[root.get('width'),root.get('height')], viewBox=root.get('viewBox'), shapes=shapes)))`,fn],{encoding:'utf8'}))
async function flow({w,h,row,out,base,store,snapshots}){
 const file=path.join(__dirname,'trio.svg')
 let t=await open(w,h),mobile=t.mobile
 const add=(what,details={})=>row.actions.push({at:now(),what,...details})
 const issue=msg=>{row.issues.push(msg);store()}
 const step=async(name,img=false)=>{
   await wait(155)
   const frame=await t.frame(),focus=await active(t),shapes=await geo(t),r={step:name,...frame,focus,shapes,image:img?w+'-'+name+'.png':null,errors:[...t.errors]}
   if(img)await t.p.screenshot({path:snapshots+name+'.png'})
   const dialog=t.p.getByRole('dialog')
   if(await dialog.count()){
    r.dialog=await dialog.boundingBox()
    r.controls=await Promise.all([dialog.getByRole('paragraph'),sel(t),cb(t),OK(t),Cancel(t)].map(async l=>({box:await l.boundingBox(),content:await l.evaluate(e=>({text:e.innerText?.trim(),value:e.value,checked:e.checked,scroll:[e.scrollWidth,e.scrollHeight],client:[e.clientWidth,e.clientHeight]}))})))
   }
   row.observations.push(r);store();return r
 }
 async function choose(index){
   if(mobile){await touch(t,sel(t));await wait(150);if(index===1)await t.p.screenshot({path:snapshots+'choices.png'})}
   else await t.press('Alt+ArrowDown')
   await t.press('Home');for(let i=0;i<index;i++)await t.press('ArrowDown');await t.press('Enter')
   await wait(100)
   const actual=await sel(t).evaluate(e=>[e.selectedIndex,e.value,e.selectedOptions[0]?.textContent])
   add('native popup',{method:mobile?'touch opens, keyboard picks Chromium popup row':'keyboard',index,actual})
   if(actual[0]!==index)issue('selection '+index+' gave '+actual)
 }
 async function round(){
   await t.enter(base)
   const landing=await step('entry',true)
   row.fsa=await t.p.evaluate(()=>({isSecureContext,open:typeof window.showOpenFilePicker,save:typeof window.showSaveFilePicker}))
   if(!landing.dialog)throw Error('storage dialog absent')
   for(const i of [1,2,0]){await choose(i);await step('choice-'+i,i===2)}
   if(mobile){await touch(t,cb(t))}else{await t.press('Tab');await t.press('Space')}
   await step('unchecked')
   if(mobile){await touch(t,cb(t))}else{await t.press('Space')}
   await step('rechecked')
   if(mobile){await touch(t,Cancel(t))}else{
    for(let i=0;i<3;i++){await t.press('Tab');await step('tab-'+i)}
    await t.press('Shift+Tab');await t.press('Enter')
   }
   await step('cancel')
   await t.p.reload();await wait(370);const cancelled=await step('cancel-reload')
   if(!cancelled.dialog){
    add('new browser profile for next confirmation after cancel');await t.close();t=await open(w,h);await t.enter(base)
   }
   await choose(1)
   if(mobile)await touch(t,OK(t));else{await t.press('Tab');await t.press('Tab');await t.press('Enter')}
   await step('confirmed')
   await t.p.reload();await wait(390)
   const remembered=await step('remember-reload')
   if(remembered.dialog){issue('remembered preference dialog reappears');if(mobile)await touch(t,Cancel(t));else await t.press('Escape')}
 }
 async function menuKeyboard(target,count) {
   let n=0
   while((await active(t))[0][0]!=='SE-MENU'&&n++<24)await t.press('Shift+Tab')
   if(n>=24)throw Error('menu focus')
   await t.press('Enter');await wait(180)
   const dst=await item(t,target).boundingBox()
   for(let i=0;i<7;i++){
    const y=await t.p.evaluate(()=>document.activeElement.getBoundingClientRect().y)
    if(Math.abs(y-dst.y)<1&&i>0)break
    await t.press('ArrowDown');await wait(140)
   }
   const actual=await t.p.evaluate(()=>document.activeElement.getBoundingClientRect().y)
   add('menu keyboard focus',{target:String(target),dst,actual,active:await active(t),isTargetActive:await item(t,target).evaluate(e=>e===document.activeElement)})
   if(Math.abs(actual-dst.y)>1)throw Error('keyboard focus mismatch')
   await step('key-target-'+count,true)
   add('keyboard Enter',{target:String(target)})
   await t.press('Enter')
 }
 async function openNative(pathname,num) {
   let chooser
   if(!mobile&&num===1){
    const waiting=t.p.waitForEvent('filechooser',{timeout:3200}).catch(()=>null)
    await menuKeyboard(/Open SVG/,'open')
    chooser=await waiting
    if(!chooser){await step('enter-open-failed',true);issue('Open SVG: keyboard Enter closes menu without filechooser')}
   }
   if(!chooser){
    const waiting=t.p.waitForEvent('filechooser',{timeout:3000}).catch(()=>null)
    await menuTap(t,/Open SVG/);chooser=await waiting
    if(!chooser)throw Error('missing input chooser')
    add('menu Open SVG',{input:mobile?'touch':'mouse after keyboard failure'})
   }
   const fields=await chooser.element().evaluate(e=>[e.tagName,e.type,e.accept])
   await chooser.setFiles(pathname);await wait(350)
   add('file input',{fields,filename:path.basename(pathname)})
   await step(num===1?'opened':'reopened',true)
 }
 async function saveNative() {
  let dl
  if(!mobile){
   const waiting=t.p.waitForEvent('download',{timeout:3800}).catch(()=>null)
   await menuKeyboard(/Save as SVG/,'save-as')
   dl=await waiting
   if(!dl){await step('enter-save-failed');issue('Save as SVG: keyboard Enter closes menu without download')}
  }
  if(!dl){
    const waiting=t.p.waitForEvent('download',{timeout:3000}).catch(()=>null)
    await menuTap(t,/Save as SVG/);dl=await waiting
    add('menu Save as SVG',{input:mobile?'touch':'mouse after keyboard failure'})
  }
  if(!dl)throw Error('no SVG download')
  const exported=snapshots+'edited.svg';await dl.saveAs(exported)
  add('Save as SVG',{suggested:dl.suggestedFilename(),saved:path.basename(exported)})
  row.exported=parse(exported);store()
  if(!mobile){
    const waiting=t.p.waitForEvent('download',{timeout:2200}).catch(()=>null)
    await t.press('s');const d=await waiting
    if(d){await d.saveAs(snapshots+'shortcut.svg');row.shortcut=parse(snapshots+'shortcut.svg')}
    else issue('s did not download')
  }
  return exported
 }
 try{
  t.p.on('filechooser',()=>add('browser filechooser'));t.p.on('download',d=>add('browser download',{name:d.suggestedFilename()}));row.original=parse(file);await round();await openNative(file,1)
  if(mobile){await drag(t,t.p.locator('#berry'),22,30)}else{for(const k of ['Escape','Tab','ArrowRight']){await t.press(k);await wait(100)}}
  await step('move',true)
  if(mobile)await touch(t,by(t,'button','Undo'));else await t.press('Control+z')
  await step('undo')
  if(mobile)await touch(t,by(t,'button','Redo'));else await t.press('Control+y')
  await step('redo')
  const exported=await saveNative()
  await t.close();t=await open(w,h);await t.enter(base)
  if(mobile)await touch(t,Cancel(t));else await t.press('Escape')
  await wait(230);await openNative(exported,2)
  if(mobile)await drag(t,t.p.locator('#berry'),-14,10)
  else for(const k of ['Escape','Tab','ArrowDown']){await t.press(k);await wait(100)}
  await step('reopened-move',true)
  if(mobile)await touch(t,by(t,'button','Undo'));else await t.press('Control+z')
  await step('reopened-undo')
 }finally{await t.close()}
}

let browser
const shared={started:start,host_request:{model:'gpt-6.3-astra',reasoning_effort:'max'},model_self_report:'Codex / GPT-6 family. Exact backend and effort not independently reported.',actual_tokens:null,actual_cost:null}
const keep=(out,name,obj)=>save(path.join(out,name+'.json'),obj)
async function runAll(){
 const root=process.argv[2]||DEFAULT_ROOT
 const out=path.resolve(process.argv[3]||path.join(__dirname,'replay-'+Date.now()))
 fs.mkdirSync(out,{recursive:true})
 const srv=await web(root)
 try{
  browser=await chromium.launch({headless:true,args:['--host-resolver-rules=MAP ui-review.test 127.0.0.1','--no-proxy-server']})
  const base=entry(srv.url)
  const env={...shared,browser:browser.version(),root,base,observations:[]}
  await Promise.all(resolutions.map(async([w,h])=>{
    const row={w,h,start:now(),actions:[],observations:[],issues:[]},snapshots=path.join(out,String(w)+'-')
    const store=()=>keep(out,'observations-'+w,row)
    const ctx={w,h,out,base,row,store,snapshots}
    try{await flow(ctx)}catch(e){row.error=e.stack;console.log(w,'STOP',e.message);process.exitCode=1}
    row.end=now();row.elapsed_seconds=(+new Date(row.end)- +new Date(row.start))/1000;store()
    env.observations.push(row);console.log(w,row.observations.map(x=>x.step).join(' '),JSON.stringify(row.issues))
  }))
  env.finished=now();env.elapsed_seconds=(+new Date(env.finished)- +new Date(start))/1000;keep(out,'observations',env)
 }finally{await browser?.close();srv.close()}
}
runAll().catch(e=>{console.error(e);process.exitCode=1})
