const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const {btn,go,load,short,input,record,swipe,geom}=require('./actions.cjs')
const {ready,isEdit,done,exp,add,erase,choose,zone,relaunch,phoneEdit}=require('./flow.cjs')
async function measure(p){
 return p.evaluate(()=>{
  const m=window.venueMap,c=m.getCenter(),sz=m.getSize(),mapRect=m.getContainer().getBoundingClientRect()
  let pins=[],layers=[]
  m.eachLayer(l=>{
    if(l instanceof L.ImageOverlay)layers.push(l.getElement().src.split('/').pop())
    if(!(l instanceof L.Marker))return
    const e=l.getElement(),ll=l.getLatLng(),proj=m.latLngToContainerPoint(ll),origin=m.getPixelOrigin()
    let native=m.layerPointToContainerPoint(L.DomUtil.getPosition(e)),prec=m.project(ll).subtract(origin).add(L.DomUtil.getPosition(m.getPane('mapPane')))
    const r=e.getBoundingClientRect(),raw={x:r.x-mapRect.left-parseFloat(e.style.marginLeft||0),y:r.y-mapRect.top-parseFloat(e.style.marginTop||0)}
    let label=e.getAttribute('aria-label'),sel=e.getAttribute('aria-pressed'),cx=Math.round(r.x+r.width/2),cy=Math.round(r.y+r.height/2)
    pins.push({label,sel,x:ll.lng,y:ll.lat,native,proj,prec,raw,center:[cx,cy],hit:e.contains(document.elementFromPoint(cx,cy))})
  })
  const attribution=document.querySelector('.leaflet-control-attribution'),a=attribution.getBoundingClientRect()
  const out=document.querySelector('#position'),f=out.getBoundingClientRect()
  const inside=r=>r.height>0&&r.width>0&&r.top>=-1&&r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
  const visible=el=>{let r=el.getBoundingClientRect();return inside(r)&&getComputedStyle(el).visibility==='visible'&&getComputedStyle(el).opacity!=='0'}
  return {version:L.version,nativeMap:m instanceof L.Map,simple:m.options.crs===L.CRS.Simple,view:{center:[c.lat,c.lng],zoom:m.getZoom(),layer:layers.includes('zones.svg')?'分區圖':layers.includes('floor.svg')?'平面圖':null},layers,pins,size:sz,rect:mapRect.toJSON(),corners:[[0,0],[600,900]].map(ll=>m.latLngToContainerPoint(ll)),position:out.innerText,positionVisible:visible(out),positionRect:f.toJSON(),attribution:attribution.innerText,creditVisible:visible(attribution),creditRect:a.toJSON(),selected:document.querySelector('.leaflet-marker-icon[aria-pressed=true]')?.getAttribute('aria-label')||null}
 })
}
const dump=(file,o)=>fs.writeFileSync(file,JSON.stringify(o,null,2)+'\n')
async function inspect(p,stem,screenshot=true){
 if(screenshot)await ready(p,stem);else await sleep(445)
 let data=await measure(p);dump(stem+'.map.json',data);return data
}
async function layer(p,target){
 let loc=R(p,'radio',target)
 if(p.h){
   let r=await T(p,target).first().boundingBox()
   if(r?.width>3)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
   else await loc.tap()
 }else{await loc.focus();await p.keyboard.press('Space')}
 await sleep(380)
}
async function drag(p){
 const m=(await measure(p)).rect
 const x=Math.round(m.x+.44*m.width),y=Math.round(m.y+.51*m.height)
 if(p.h)await swipe(p,x,y,-Math.min(75,Math.round(m.height*.23)))
 else{
  await p.mouse.move(x,y);await p.mouse.down()
  await p.mouse.move(x+72,y-46,{steps:10});await sleep(175);await p.mouse.up()
 }
 await sleep(470)
}
async function plus(p){await go(p,/^(Zoom in|放大)$/);await sleep(370)}
async function minus(p){await go(p,/^(Zoom out|縮小)$/);await sleep(370)}
async function home(p){await go(p,'全館');await sleep(390)}
async function probe(p,x,y){
 await p.evaluate(()=>{window.venueMap.once('click',e=>{window.__reviewClick={lat:e.latlng.lat,lng:e.latlng.lng,containerPoint:e.containerPoint}})})
 if(p.h)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
 await sleep(360)
 return await p.evaluate(()=>window.__reviewClick||null)
}
module.exports={measure,dump,inspect,layer,drag,plus,minus,home,probe}
