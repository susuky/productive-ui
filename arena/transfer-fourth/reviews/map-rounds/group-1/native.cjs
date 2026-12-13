const {run,open,entries,sizes,save,log,snap,settle,aria}=require('./base.cjs')
const {btn,record}=require('./actions.cjs')
const {tap}=require('./transfer2.cjs')
const {pan}=require('./handoff.cjs')
const state=async(p)=>p.evaluate(()=>{
 const l=L,v=map.getCenter(),z=map.getZoom(),markers=[],images=[]
 map.eachLayer(m=>{
  if(m instanceof L.ImageOverlay)images.push(m.getElement().getAttribute('src'))
  if(!(m instanceof L.Marker)||!m.getElement())return
  const el=m.getElement(),ll=m.getLatLng(),native=map.layerPointToContainerPoint(L.DomUtil.getPosition(el)),expected=map.latLngToContainerPoint([435.375,365.625])
  markers.push({name:el.getAttribute('aria-label'),xy:[ll.lng,ll.lat],native:[native.x,native.y],expectedB:[expected.x,expected.y],box:el.getBoundingClientRect().toJSON()})
 })
 return {leaflet:l.version,instance:map instanceof L.Map,simple:map.options.crs===L.CRS.Simple,view:{center:[v.lat,v.lng],zoom:z,layer:images.find(i=>i.includes('zones'))?'分區圖':images.find(i=>i.includes('floor'))?'平面圖':images.join()},images,markers,size:map.getSize(),attribution:document.querySelector('.leaflet-control-attribution')?.innerText || [...document.querySelectorAll('a')].find(a=>a.innerText.includes('Leaflet'))?.parentElement.innerText,keyboardEnabled:map.keyboard.enabled()}
})
const raw=async x=>{
 const {a,p,d,i}=x,rec={}
 const keep=async (key,t=470)=>{await settle(p,t);rec[key]=await state(p);save(d+'/map.json',rec)}
 await keep('initial',100)
 const zoom=async up=>tap(x,btn(x,up?/^(放大|Zoom in)$/:/^(縮小|Zoom out)$/),up?'zoom-in':'zoom-out')
 const layer=async name=>tap(x,a==='V32'?p.getByRole('radio',{name}):p.getByText(name,{exact:true}).first(),name)
 await zoom(true);await keep('in')
 await zoom(false);await keep('out')
 await zoom(true);await keep('beforeDrag')
 await pan(x);await keep('drag',160)
 const m=p.locator('#map')
 let n=0
 while(!await m.and(p.locator(':focus')).count()&&n++<24)await p.keyboard.press('Tab')
 record(x,{target:'keyboard map',tabCount:n,focused:!!await m.and(p.locator(':focus')).count()})
 if(n>24)await m.focus()
 await keep('beforeKey',100);await p.keyboard.press('ArrowRight');await keep('arrow')
 await layer('分區圖');await keep('zones',190);await snap(p,d+'/zone',40)
 await layer('平面圖');await keep('floor',180)
 await tap(x,btn(x,'全館'),'home');await keep('home',630)
 const r=await m.boundingBox(),u=Math.round(r.x+r.width*.53),v=Math.round(r.y+r.height*.54)
 await p.evaluate(()=>{window.__reviewPoint=null;map.once('click',e=>{window.__reviewPoint=[e.latlng.lng,e.latlng.lat]})})
 if(i)await p.touchscreen.tap(u,v);else await p.mouse.click(u,v)
 await snap(p,d+'/xy',540)
 const shown=await p.locator('body').innerText(),coords=await p.evaluate(()=>window.__reviewPoint)
 rec.position={u,v,coords,shown}
 save(d+'/map.json',rec)
}
const test=async(b,a,i)=>{
 const p=await open(b,a,i),d='native/'+a+'/'+sizes[i].join('x'),x={a,i,d,p}
 try{await raw(x)}catch(e){log('native/errors.jsonl',{a,i,error:e.stack});await snap(p,d+'/error',70)}finally{await p.context().close()}
}
if(require.main===module)run(async b=>{for(let a of entries)await Promise.all(sizes.map((_,i)=>test(b,a,i)))})
module.exports={state,raw}
