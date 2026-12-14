const {chromium}=require('playwright'),fs=require('fs'),path=require('path')
const home='http://length.localhost/'
const text=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
async function open(b,version,layout,w,h){
 const touch=w<640,ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,deviceScaleFactor:1})
 const p=await ctx.newPage()
 p.setDefaultTimeout(2200)
 p.mode=version
 await p.route('**/*',route=>{
  const file=new URL(route.request().url()).pathname.slice(1)||'index.html'
  if(file==='index.html'){
   const css=p.mode!=='first'?'<link rel="stylesheet" href="surface.css">':''
   const code=['typed','joined','final'].includes(p.mode)?'<script defer src="'+p.mode+'.js"></script>':''
   return route.fulfill({contentType:'text/html',body:text(file).replace('</head>',css+code+'</head>')})
  }
  return route.fulfill({path:path.join(__dirname,file)})
 })
 p.input=await ctx.newCDPSession(p)
 p.tap=async s=>touch?p.locator(s).tap():p.locator(s).click()
 p.on('pageerror',e=>console.log(version,layout,w,e.message))
 await p.addInitScript(()=>{
  window.events=[]
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','keydown','focusin','focusout','change','input','click'])document.addEventListener(type,e=>events.push([type,e.target.id||e.target.parentNode.id||e.target.tagName,e.key||e.data||e.pointerType||null,e.clientX??null,e.target.value||null]),true)
 })
 await p.goto(home+'?layout='+layout)
 return p
}
async function snapshot(p){
 return p.evaluate(()=>{
 const rect=el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height,r.bottom]}
 return {active:document.activeElement.id||document.activeElement.tagName,position:['a','b'].map(id=>Number(document.getElementById(id).getAttribute('aria-valuenow'))),lengths:[...document.querySelectorAll('dd')].map(d=>d.textContent),fields:[...document.querySelectorAll('input,output')].map(x=>x.value),saved:localStorage.getItem('selvedge'),controls:rect(document.getElementById('controls')),grips:[...document.querySelectorAll('.grip rect')].map(rect),undo:!document.getElementById('undo').disabled,redo:!document.getElementById('redo').disabled,scroll:[scrollX,scrollY],events:events.splice(0)}
 })
}
async function drag(p,id,delta,abort=false){
 const a=await p.locator('#'+id+' rect').boundingBox()
 const svg=await p.locator('#loom').boundingBox(),dx=delta/120*262*svg.width/310
 const x=a.x+a.width/2,y=a.y+a.height/2
 const at=i=>({x:x+dx*i/12,y})
 const touch=await p.evaluate(()=>navigator.maxTouchPoints>0)
 if(touch){
 const send=async(type,touchPoints)=>p.input.send('Input.dispatchTouchEvent',{type,touchPoints})
 await send('touchStart',[at(0)])
 for(let i=1;i<=12;i++)await send('touchMove',[at(i)])
 const held=await snapshot(p)
 await send(abort?'touchCancel':'touchEnd',[]);await p.waitForTimeout(340)
 return {held,start:at(0),target:at(12),delta}
 }
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:12})
 const held=await snapshot(p)
 await p.mouse.up()
 return {held,start:at(0),target:at(12),delta}
}
async function run(browser,version,layout,w,h){
 const dir=path.join(__dirname,version,layout+'-'+w)
 fs.mkdirSync(dir,{recursive:true})
 const p=await open(browser,version,layout,w,h)
 const results={version,layout,w,h,browser:browser.version(),tokens:null,cost:null,steps:[]}
 const snap=async label=>{const state=await snapshot(p);results.steps.push([label,state]);return state}
 try{
 const start=await snap('start')
 await p.screenshot({path:path.join(dir,'open.png')})
 results.drag=await drag(p,'a',32)
 const finish=await snap('release');await p.screenshot({path:path.join(dir,'release.png')})
 if(finish.undo){await p.tap('#undo');await snap('undo');await p.tap('#redo');await snap('redo')}
 if(w<640){results.cancel=await drag(p,'b',21,true);await snap('cancel')}
 await p.reload();const resumed=await snap('reopened')
 if(w>640){await p.keyboard.press('Tab');await p.keyboard.press('ArrowRight');await snap('next');await p.keyboard.press('Control+z');await snap('undo next')}
 console.log(version,layout,w,'controls-bottom',start.controls[4],'move',results.drag.held.position[0],finish.position[0],resumed.position.join(','),'events',results.drag.held.events.filter(e=>e[0]==='pointercancel').length)
 }catch(e){results.error=e.message;console.log(version,layout,w,e.message)}
 finally{fs.writeFileSync(path.join(dir,'evidence.json'),JSON.stringify(results,null,1));await p.context().close()}
}
module.exports={open,snapshot,drag,chromium,path,fs,text}
if(require.main===module)(async()=>{const b=await chromium.launch({args:['--disable-gpu']});try{for(const v of process.argv.slice(2))for(const layout of ['ledger','inline'])await Promise.all([[320,480],[390,640],[1280,800]].map(a=>run(b,v,layout,...a)))}finally{await b.close()}})()
