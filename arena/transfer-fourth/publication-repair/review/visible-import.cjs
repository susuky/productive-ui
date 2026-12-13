const {base,study,launch,shot,save}=require('./visit.cjs')
const {route,hit}=require('./entries.cjs')
async function trial(visit,i,slow=false){
 const name=slow?'seen':String(i),w=1440,log={name,slow,events:[],choosers:0}
 let p=await visit(study,w,900)
 try{
  await route(p,w,'r12','study',{},false)
  await p.addInitScript(()=>{
   const read=(type,e)=>{
    const b=document.getElementById('import')
    if(!b)return
    const r=b.getBoundingClientRect(),style=getComputedStyle(b),x=r.left+r.width/2,y=r.top+r.height/2,under=document.elementFromPoint(x,y)
    console.log("OBS "+JSON.stringify({type,t:performance.now(),state:document.readyState,visible:!!b.offsetWidth&&style.visibility==='visible'&&style.display!=='none',enabled:!b.disabled,receives:b.contains(under),caption:b.innerText,xy:[x,y],hit:under?.outerHTML.slice(0,100),target:e?.target?.closest?.('button,input')?.id, trusted:e?.isTrusted,handler:typeof b.onclick,leaflet:!!document.querySelector('.leaflet-container'),paint:performance.getEntriesByType('paint').map(x=>[x.name,x.startTime])}))
   }
   for(const type of ['pointerdown','click'])document.addEventListener(type,e=>read(type,e),{capture:true,passive:true})
   document.addEventListener("DOMContentLoaded",()=>read("dom-ready"));window.addEventListener("load",()=>read("loaded"))
   function visible(){if(document.getElementById("import")?.offsetWidth)read("first-layout");else requestAnimationFrame(visible)}
   requestAnimationFrame(visible)
  })
  if(slow){
   const cdp=await p.context().newCDPSession(p)
   await cdp.send('Network.enable')
   log.network={offline:false,latency:240,downloadThroughput:55000,uploadThroughput:85000}
   await cdp.send('Network.emulateNetworkConditions',log.network)
  }
  p.on('console',msg=>{if(msg.text().startsWith("OBS "))log.events.push(JSON.parse(msg.text().slice(4)))})
  p.on('filechooser',()=>{log.choosers++})
  const repaired=p.getByRole('link',{name:'Open corrected preview'})
  await repaired.scrollIntoViewIfNeeded();await hit(repaired,w);const b=p.locator('#import');await b.waitFor()
  log.keys=await p.evaluate(()=>Object.keys(localStorage))
  if(slow){await p.waitForFunction(()=>performance.getEntriesByType('paint').some(x=>x.name==='first-contentful-paint'));await p.waitForTimeout(350);await shot(p,'import-seen-before')}
  await hit(b,w);await shot(p,'import-'+name+'-click')
  await p.waitForLoadState('load',{timeout:25000});await p.waitForTimeout(320)
  log.first=log.choosers===1
  if(!log.first){await hit(b,w);await p.waitForTimeout(250);log.retry=log.choosers===1}
  log.timing=await p.evaluate(()=>({resources:performance.getEntriesByType("resource").filter(r=>/leaflet\.js|app\.js/.test(r.name)).map(r=>[r.name,r.startTime,r.responseEnd]),paint:performance.getEntriesByType('paint').map(x=>[x.name,x.startTime])}))
 }catch(e){log.error=String(e)}finally{
  save("import-"+name+".json",log)
  console.log(name,log.first,log.retry,log.events.filter(e=>e.type==='click'&&e.target==='import').map(e=>[e.state,e.t,e.receives,e.enabled,e.visible,e.handler,e.paint]),log.error)
  await p.context().close()
 }
}
launch(async visit=>{await trial(visit,4,true)})
