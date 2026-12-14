// One horizontal unit in the full preview represents one end. Render texture at
// subpixel resolution so fine ends remain legible on a narrow reed.
import {fmt} from './model.js'

export function weave(canvas,p,lots,unit){
  const ratio=Math.max(2,window.devicePixelRatio)
  const w=Math.round(canvas.clientWidth*ratio), h=Math.round(canvas.clientHeight*ratio)
  if(!w||!h)return
  canvas.width=w
  canvas.height=h
  const context=canvas.getContext('2d')
  const bitmap=context.createImageData(w,h)
  const pixels=bitmap.data
  let base=0
  const runs=p.stripes.map(({yarn,ends})=>{
    const lot=lots.get(yarn)
    const start=base
    base+=ends
    return {start,end:base, rgb:lot.hex.slice(1).match(/../g).map(v=>parseInt(v,16))}
  })
  const count=unit?base:base*p.repeat
  const step=w/count
  const ply=Math.max(2,Math.min(6,step/Math.max(1,Math.round(step/5))))
  const rowPx=Math.min(5,Math.max(3.8,ply*.8))
  const fringe=Math.round(h<280?ratio*6:ratio*10)
  const twist=new Float32Array(h), row=new Int32Array(h), thread=new Float32Array(h)
  for(let y=0;y<h;y++){
    const u=y/rowPx
    row[y]=Math.floor(u)
    thread[y]=Math.sin(Math.PI*(u%1))
    twist[y]=Math.sin(1.47*y)
  }
  let run=0, prev=-1
  for(let x=0;x<w;x++){
    const end=(x+.5)/step%base
    if(end<prev)run=0
    while(run+1<runs.length&&end>=runs[run].end)run++
    prev=end
    const {rgb:[red,green,blue],start}=runs[run]
    const strand=(x+.5)/ply
    const odd=Math.floor(strand)%2
    const rib=Math.sin(Math.PI*(strand%1))
    const spine=.955+.14*rib+.04*Math.sin(strand*6.283)
    const seam=(end-start)*step<1.8&&x>0
    const top=2+Math.sin(x*.015)*.7
    const bottom=h-fringe-2+Math.sin(x*.027)
    const length=bottom+fringe*(.72+.16*Math.sin(Math.floor(strand)*39.37)+.1*Math.sin(strand*.5))
    const shade=.98+.017*Math.sin(strand*.22)+.015*Math.cos(strand*.045)
    for(let y=0;y<h;y++){
      if(y<top||y>length)continue
      const tuft=y>bottom
      if(tuft&&rib<.39)continue
      const over=(row[y]+odd)%2===1
      let surface=over ? .99+.1*rib-.07*(1-thread[y]) : .91+.1*thread[y]
      let glow=(over?rib*9:thread[y]*18)+twist[y]*1.6
      if(tuft){ surface=.84+.18*rib;glow=3 }
      if(Math.abs(y-bottom+3)<3||Math.abs(y-top-2)<2)surface*=.87
      const light=spine*surface*shade*(seam?.84:1)
      const grain=glow+(Math.random()-.5)*15
      const i=4*(y*w+x)
      pixels[i]=red*light+grain
      pixels[i+1]=green*light+grain
      pixels[i+2]=blue*light+grain*.9
      pixels[i+3]=tuft?220:255
    }
  }
  context.putImageData(bitmap,0,0)
  canvas.setAttribute('aria-label', (unit?'One repeat':p.repeat+' repeats')+', '+count+' ends from left to right. '+p.stripes.map((s,i)=>'Stripe '+(i+1)+', '+s.yarn+', '+s.ends+' ends').join('. '))
}
export function ruler(width,node){
  const ideal=width/Math.max(2,Math.floor(node.clientWidth/74))
  const scale=10**Math.floor(Math.log10(ideal))
  const tick=[1,2,2.5,5,10].map(k=>k*scale).find(t=>t>=ideal)
  let html='<span>0</span>'
  if(tick>0&&Number.isFinite(tick)){
    for(let i=1;i*tick<width*.84;i++){
      html+='<span style="left:'+i*tick/width*100+'%">'+fmt(i*tick)+'</span>'
    }
  }
  node.innerHTML=html+'<span>'+fmt(width)+' cm</span>'
  node.style.setProperty('--tick',tick/width*10+'%')
}
export function locate(f,p,base,unit){
  let pos=(f*(unit?1:p.repeat)%1)*base
  for(const [i,s] of p.stripes.entries()){
    if(pos<s.ends) return i
    pos-=s.ends
  }
  return p.stripes.length-1
}
export function mark(node,p,m,selected,unit){
  node.replaceChildren()
  if(selected==null||!p.stripes[selected])return
  const total=unit?1:p.repeat
  const start=p.stripes.slice(0,selected).reduce((n,s)=>n+s.ends,0)/m.base
  const width=p.stripes[selected].ends/m.base
  if(total>node.clientWidth/3)return
  for(let i=0;i<total;i++){
    const marker=document.createElement('span')
    marker.style.cssText='left:'+100*(i+start)/total+'%;width:'+100*width/total+'%'
    node.append(marker)
  }
}

