globalThis.native=async (trigger,label='1',page=p)=>{
 let save=page.waitForEvent('download',{timeout:6500}).catch(()=>null)
 await trigger()
 let d=await save
 if(!d){note('noDownload',label);return null}
 let dest=dir+'/downloads/'+label+'/'+d.suggestedFilename()
 mkdir(path.dirname(dest));await d.saveAs(dest);note('download',label,d.suggestedFilename(),dest,fs.statSync(dest).size)
 return dest
}
globalThis.viewer=async (file,func)=>{
 let c=await fresh()
 try{
  let v=await c.newPage();let url=require('node:url').pathToFileURL(path.resolve(file)).href
  note('handoff',url);await v.goto(url,{waitUntil:'load'});await func(v)
 }finally{await c.close()}
}
globalThis.byTab=async (test,limit=35,reverse=false)=>{
 for(let i=0;i<=limit;i++){
  let f=await focus()
  if(test(f)){note('tabTarget',f);return true}
  if(i===limit){note('tabTargetMiss');return false}
  await tabs(1,reverse?'Shift+Tab':'Tab')
 }
}
globalThis.activate=async (test,k='Enter',limit=35,reverse=false)=>{
 if(!await byTab(test,limit,reverse))throw Error('tabTargetMiss '+test)
 await key(k);await wait(400)
}
globalThis.rect=async locator=>{
 let bb=await locator.boundingBox();if(!bb)throw Error('invisible');return [bb.x+bb.width/2,bb.y+bb.height/2]
}
globalThis.use=async (loc,k='Enter')=>{
 if(!await loc.isVisible())throw Error('control not visible '+loc)
 let [x,y]=await rect(loc)
 if(m){await hit(x,y);return}
 await activate(f=>f[6]<=x&&f[7]<=y&&f[6]+f[8]>=x&&f[7]+f[9]>=y,k)
}
globalThis.labels=async ()=>p.locator('button:visible,[role=button]:visible,select:visible,a:visible,[role=tab]:visible,input:visible,textarea:visible').evaluateAll(ns=>ns.map(n=>{
 let b=n.getBoundingClientRect()
 return [n.getAttribute('aria-label')||n.title||n.innerText?.slice(0,32)||n.placeholder||n.localName,Math.round(b.x+b.width/2),Math.round(b.y+b.height/2)]
}).filter(a=>a[1]>0&&a[2]>0))
await start('Z02',0);await shot('entry');info(await visible(),await labels(),await focus())
