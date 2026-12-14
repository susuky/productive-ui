// Warp-dominant plain weave. Each column samples a position in the ordered
// card, so zoom, the ruler and hit testing use exactly the same boundaries.
import {fmt} from './warp.js'
export function bands(plan,cones) {
 let a=0
 return plan.stripes.map(({ends,yarn},index)=>{
   const lo=a, c=cones.get(yarn).hex
   a+=ends
   return {lo,hi:a,index,rgb:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))}
 })
}
export function draw(canvas, ruler, rec, info, cones){
 const p=rec.plan, unit=rec.mode==='unit', n=unit?info.unit:info.ends
 const parts=bands(p,cones), span=n/p.endsPerCm
 const tickCount=canvas.clientWidth>500?4:2
 ruler.innerHTML=Array.from({length:tickCount+1},(_,i)=>'<span>'+fmt(span*i/tickCount)+(i===tickCount?' cm':'')+'</span>').join('')
 canvas.setAttribute('aria-label',(unit?'One repeat':p.repeat+' repeats')+', '+n+' ends, '+fmt(span)+' cm across. '+p.stripes.map(s=>s.yarn+' '+s.ends).join(', '))
 const d=2, w=canvas.width=Math.round(canvas.clientWidth*d), h=canvas.height=Math.round(canvas.clientHeight*d)
 if(!w||!h)return
 const ctx=canvas.getContext('2d')
 const img=ctx.createImageData(w,h), pixels=img.data
 const edge=Math.min(22,h*.085), stride=w/n
 const fiber=Math.max(2.3,Math.min(9,stride/Math.max(1,Math.round(stride/8))))
 const row=Math.min(6,fiber*1.05)
 const sin=Math.sin
 let j=0,prev=-1
 for(let x=0;x<w;x++){
   const end=(x+.5)/stride, pos=end%info.unit
   if(pos<prev)j=0
   while(parts[j].hi<=pos && j<parts.length-1)j++
   prev=pos
   const b=parts[j], [red,green,blue]=b.rgb, t=x/fiber,k=Math.floor(t), fx=t-k
   const raised=.22*sin(Math.PI*fx)-.14
   const warpHi=.92+raised+.045*sin(k*7.234)+.036*sin(x*3.8)
   const top=edge*(.54+.24*sin(k*31.3)+.16*sin(k*15.3)),bot=h-edge*(.50+.21*sin(k*9.31)+.17*sin(k*71.1))
   const split=(pos-b.lo)*stride<1.25 && stride>1.5
   const active=rec.selected===j
   for(let y=0,i=x*4;y<h;y++,i+=4*w){
     if(y<top||y>bot)continue
     const hem=y<edge||y>h-edge
     if(hem&&fx<.19)continue
     const selvedge=y<edge+6||y>h-edge-6
     const f=(y+.65*sin(x*.07)+.85*sin(x*.032))/row
     const onTop=(Math.floor(f)+k)%2
     const light=hem?warpHi:warpHi*(1+.12*(onTop?1:-1)+.095*sin(Math.PI*2*f))
     const a=(split?.82:1)*(light+.07*sin(x*6.9+y*2.43+k*.73))
     const bounce=hem?2:(onTop?3:19)+(selvedge?10:0)
     pixels[i]=red*a+bounce
     pixels[i+1]=green*a+bounce*.96
     pixels[i+2]=blue*a+bounce*.86
     pixels[i+3]=255
     if(active && y>h-edge-10&&y<h-edge){
       const val=y<h-edge-6?255:15
       pixels[i]=val;pixels[i+1]=val+(val===15?50:0);pixels[i+2]=val+(val===15?40:0)
     }
   }
 }
 ctx.putImageData(img,0,0)
}
