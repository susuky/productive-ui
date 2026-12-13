const {fs,path,dir,entries,sizes,wait,input,save,start,open,aria,shot}=require('./base.cjs')
const {btn}=require('./discover.cjs'),{receive}=require('./routes.cjs')
const {mobile,field,pos,visible,gesture,bring,press,write,record,change,editVals}=require('./human.cjs')
const {row,marker,waitSet,newVals,logit,snap,down,leave,add,undo,pan,handoff,desktop}=require('./journey.cjs')
const {phone,back}=require('./transfer.cjs')
async function measure(p){
 return await p.evaluate(()=>{
  const m=map, c=m.getCenter(), b=m.getContainer().getBoundingClientRect(), z=m.getZoom(), ms=[],layers=[]
  m.eachLayer(l=>{
   if(l instanceof L.ImageOverlay)layers.push(l.getElement()?.getAttribute('src'))
   if(l instanceof L.Marker){
    const el=l.getElement()
    if(!el)return
    const v=l.getLatLng(),r=el.getBoundingClientRect(),offset=l.options.icon.options.iconAnchor
    if(!offset)return
    const pt=m.latLngToContainerPoint([435.375,365.625]), xy=[r.left-b.left+offset[0],r.top-b.top+offset[1]], pos=m.latLngToContainerPoint(v)
    ms.push({label:el.getAttribute('aria-label')||el.getAttribute('title'),x:v.lng,y:v.lat,anchor:xy,projected:[pos.x,pos.y],expectedB:[pt.x,pt.y],deltaB:[xy[0]-pt.x,xy[1]-pt.y],visible:xy[0]>=0&&xy[1]>=0&&xy[0]<b.width&&xy[1]<b.height})
   }
  })
  return {leaflet:L.version,real:m instanceof L.Map,simple:m.options.crs===L.CRS.Simple,box:[b.x,b.y,b.width,b.height],view:{center:[c.lat,c.lng],zoom:z,layer:layers.map(x=>x.includes('zones')?'分區圖':x.includes('floor')?'平面圖':x).join('+')},ms,attribution:document.querySelector('.leaflet-control-attribution')?.innerText}
 })
}
async function observe(p,log,what){
 let r=await measure(p)
 logit(log,'measurement',{what,...r})
 return r
}
async function controls(b,a,s,folder){
 const stem=folder+'/'+a+'/native/'+s.join('x'),log=[]
 fs.mkdirSync(stem,{recursive:true})
 const p=await open(b,a,s)
 try{
 let r=await observe(p,log,'initial')
 const [x,y,w,h]=r.box
 const at=[Math.round(x+w*.44),Math.round(y+h*.54)]
 const ev=await p.evaluateHandle(()=>({read:new Promise(resolve=>{
   map.once('click',e=>resolve({x:e.latlng.lng,y:e.latlng.lat,px:[e.containerPoint.x,e.containerPoint.y]}))
   setTimeout(()=>resolve(null),5000)
 })}))
 if(mobile(p))await p.touchscreen.tap(...at);else await p.mouse.click(...at)
 const result=await ev.evaluate(v=>v.read)
 await waitSet(p)
 let t=await p.locator('body').innerText()
 const xyFields=[]
 for(let name of ['X 座標','Y 座標']){
  const l=field(p,name)
  if(await l.count())xyFields.push({name,value:await l.inputValue(),visible:await visible(p,l)})
 }
 logit(log,'readback',{at,event:result,text:t,xyFields})
 await shot(p,stem+'/xy')
 if(await btn(p,/^取消$/).count()){
  await press(p,btn(p,/^取消$/).first(),log,'取消新增')
  await waitSet(p)
 }
 await observe(p,log,'beforeControls')
 await press(p,btn(p,/放大|Zoom in/),log,'放大');await waitSet(p);await observe(p,log,'zoomIn')
 await press(p,btn(p,/縮小|Zoom out/),log,'縮小');await waitSet(p);await observe(p,log,'zoomOut')
 if(mobile(p))await gesture(p,...at,60,20)
 else{await p.mouse.move(...at);await p.mouse.down();await p.mouse.move(at[0]+60,at[1]+20,{steps:16});await wait(p,180);await p.mouse.up()}
 await waitSet(p);await observe(p,log,'drag')
 await p.locator('.leaflet-container').focus()
 await p.keyboard.press('ArrowRight');await waitSet(p);await observe(p,log,'arrow')
 for(let layer of ['分區圖','平面圖']){
  let l=p.getByText(layer,{exact:true}).first()
  let r=await l.boundingBox()
  let at=[Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]
  if(mobile(p))await p.touchscreen.tap(...at)
  else await p.mouse.click(...at)
  await waitSet(p);await observe(p,log,layer)
  if(layer==='分區圖')await shot(p,stem+'/zones')
 }
 await press(p,btn(p,/全館/),log,'全館');await waitSet(p)
 await observe(p,log,'home')
 await shot(p,stem+'/home')
 }catch(e){logit(log,'error',{err:String(e)});console.log('error',a,s,e.message.slice(0,140));await snap(p,stem,log,'failure')}
 finally{save(stem+'/work.json',log);await p.context().close()}
}
module.exports={measure,observe,controls}
if(require.main===module)start(async b=>{
 const folder=process.argv[2]||'audit',mode=process.argv[3]||'all'
 for(let {alias:a} of entries){
  if(process.argv[4]&&a!==process.argv[4])continue
  if(['all','controls'].includes(mode))await Promise.all(sizes.map(s=>controls(b,a,s,folder)))
  console.log('native',a)
  if(mode==='controls')continue
  let f=mode==='phone'?path.resolve(folder+'/'+a+'/desk/12-handoff.json'):await desktop(b,a,folder,observe)
  if(!f||mode==='desk')continue
  console.log('desk',a)
  await Promise.all(sizes.slice(1).map(async s=>{
   let r=await phone(b,a,folder,s,f,observe)
   if(r)await back(b,a,folder,s,r,observe)
   console.log('done',a,s.join('x'))
  }))
 }
})
