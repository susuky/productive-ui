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
async function center(t,l){
 let b=await l.boundingBox();if(!b)throw new Error('Missing '+l)
 const x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2),vp=t.p.viewportSize()
 if(x<0||x>=vp.width||y<0||y>=vp.height)throw new Error('outside '+l+' '+JSON.stringify(b))
 return [x,y]
}
async function touch(t,l){return t.tap(...await center(t,l))}

async function fling(t,down=true) {
 const {width:w,height:h}=t.p.viewportSize(),x=Math.floor(w*.44),cdp=await t.context.newCDPSession(t.p)
 const send=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 const ym=i=>Math.floor((down?.08+i*.14:.92-i*.14)*h)
 await send('touchStart',ym(0));for(let i=1;i<=6;i++){await send('touchMove',ym(i));await wait(4)} 
 await send('touchEnd');await cdp.detach()
}

const DEFAULT_ROOT='docs', entry=u=>u+'/arena/'
async function flow({w,h,row,out,base,store,snapshots}) {
 const tasks=['seventh-sound-regions','seventh-image-compare','svg-palettes']
 let t=await open(w,h),mobile=t.mobile
 const url=base+'?view=results&run=seventh-h32'
 const add=(what,details={})=>row.actions.push({at:now(),what,...details})
 const issue=msg=>{row.issues.push(msg);store()}
 const focus=async l=>l.evaluate(e=>e===document.activeElement)
 const grant=async()=>{await t.context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(base).origin})}
 const record=async(step,screenshot=true)=>{
  await wait(260)
  const frame=await t.frame(),ui=await t.ui(),file=step+'.png'
  if(screenshot)await t.p.screenshot({path:snapshots+file})
  const obs=await t.p.evaluate(()=>{
   const on=e=>!!e.getBoundingClientRect().width&&!!e.getBoundingClientRect().height
   const box=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(x=>Math.round(x))}
   const selects=[...document.querySelectorAll('select')].filter(on).map(e=>({label:e.labels?.[0]?.childNodes[0]?.textContent.trim()||e.getAttribute('aria-label'),value:e.value,selected:e.selectedOptions[0]?.textContent,box:box(e)}))
   const code=[...document.querySelectorAll('code')].filter(on).map(e=>e.innerText)
   const links=[...document.querySelectorAll('a,button')].filter(on).filter(n=>n.innerText==='Run'||n.innerText==='Results'||n.innerText?.includes('Prepare a comparison')||n.innerText==='Task brief'&&n.closest('h3')||n.getAttribute('aria-label')?.startsWith('Open preview:')).map(e=>[e.innerText,e.getAttribute('href'),box(e)])
   const body=document.body.innerText
   return {selects,code,links,detail:body.includes('564 rendered')?body.split('564 rendered').pop().slice(0,370):body.slice(0,270)}
  })
  const r={step,...frame,ui,...obs,errors:[...t.errors],image:screenshot?w+'-'+file:null}
  row.observations.push(r);store();return r
 }
 async function until(l,back=false){
   let n=0;while(!await focus(l)&&n<55){await t.press(back?'Shift+Tab':'Tab');n++}
   add('keyboard travel',{direction:back?'back':'forward',count:n,target:String(l)})
   if(!await focus(l))throw Error('Tab navigation missed '+l+' '+JSON.stringify(await t.frame()))
 }
 const button=name=>t.p.getByRole('button',{name,exact:true}),combo=name=>t.p.getByRole('combobox',{name,exact:true})
 async function toTopFor(l){
  const ys=[(await t.frame()).scroll[1]]
  for(let i=0;i<22;i++){const b=await l.boundingBox();if(b&&b.y>=0&&b.y+b.height<h)break
   await fling(t);await wait(360);ys.push((await t.frame()).scroll[1])
  }
  await wait(680);add('touch flings to navigation',{ys,endY:(await t.frame()).scroll[1]})
 }
 async function nav(name) {
  const l=button(name)
  if(mobile){await toTopFor(l);await touch(t,l)}else{await until(l,name==='Results');await t.press('Enter')}
  add('go '+name);await wait(320)
 }
 async function intoView(l){
  const ys=[]
  for(let i=0;i<10;i++){
   const box=await l.boundingBox()
   if(!box)throw Error('No control '+l)
   if(box.y>=30&&box.y+box.height<=h-22)break
   const d=Math.max(-h*.68,Math.min(h*.68,box.y-h*.35))
   const start=d>0?Math.round(h*.85):Math.round(h*.13)
   await t.swipe(32,start,Math.round(start-d));ys.push((await t.frame()).scroll[1])
  }
  if(ys.length)add('touch scroll to visible control',{ys})
 }
 async function choose(label,value) {
   const l=combo(label),pos=await l.evaluate((e,v)=>[e.selectedIndex,[...e.options].findIndex(o=>o.value===v)],value)
   if(pos[1]<0)throw Error(value)
   if(mobile){await intoView(l);await touch(t,l);await wait(100)}
   else if(!await focus(l)){let back=await t.p.evaluate(()=>['SELECT','BUTTON'].includes(document.activeElement.tagName)&&document.activeElement.innerText?.trim().startsWith('Copy'));await until(l,back)}
   if(!mobile)await t.press('Alt+ArrowDown')
   await wait(85);await t.press('Home');for(let i=0;i<pos[1];i++)await t.press('ArrowDown');await t.press('Enter')
   await wait(270);const actual=await l.inputValue()
   add('native select',{label,value,pos,method:mobile?'touch opens native select, keyboard confirms popup row':'keyboard',actual})
   if(value!==actual)throw Error('wanted '+value+' got '+actual)
 }
 async function copy(step){
   const l=button('Copy')
   if(mobile){await intoView(l);await touch(t,l)}else{await until(l);await t.press('Enter')}
   await wait(165);const cli=await t.p.evaluate(()=>navigator.clipboard.readText()).catch(e=>e.message)
   const rec=await record(step,false);rec.clipboard=cli;rec.clipboardMatches=cli===rec.code[0];store()
   if(!rec.clipboardMatches)issue('Copy failure at '+step+': '+cli)
 }
 async function fresh(dest,step){
   const u=await open(w,h);const old=t;t=u
   try{await t.enter(dest);await record(step)}finally{await u.close();t=old}
 }
 try{
  await grant();await t.enter(url);await record('history')
  await t.p.reload();await record('history-reload',false)
  await nav('Run');await record('history-prepare')
  await choose('Task',tasks[1]);await record('change-task',false)
  await choose('Skill','interface-design');await record('unpublished-prepare')
  await copy('unpublished-copy');await nav('Results');await record('unpublished')
  const missing=t.p.url()
  await t.p.reload();await record('unpublished-reload',false);await fresh(missing,'unpublished-new')
  const back=t.p.getByRole('link',{name:'Prepare a comparison',exact:true})
  if(mobile)await touch(t,back);else{await until(back);await t.press('Enter')}
  await record('return-prepare')
  await choose('Skill','productive-ui');await record('image-prepare',false);await copy('image-copy')
  await nav('Results');await record('image-published')
  const image=t.p.url();await t.p.reload();await record('image-reload',false);await fresh(image,'image-new')
  await nav('Run');await record('image-prepare-again',false);await choose('Task',tasks[2]);await record('older-prepare',false)
  await copy('older-copy');await nav('Results');await record('older-result')
  await fresh(base+'?view=results','overview')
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
