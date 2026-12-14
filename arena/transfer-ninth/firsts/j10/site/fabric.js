import {widthCm} from './warp.js'

// Every column maps to an end. Plain weave alternates a raised warp
// thread with a fine, neutral weft. The loose ends show the warp alone.
export function weave(canvas,ruler,p,stats,cones,single) {
 const scale=window.devicePixelRatio||1
 const width=canvas.clientWidth, height=canvas.clientHeight
 const w=Math.round(width*scale), h=Math.round(height*scale)
 if(!w||!h)return
 const count=single?stats.perSet:stats.ends
 const across=count/p.endsPerCm
 canvas.width=w
 canvas.height=h
 const line=width/Math.ceil(width/56)
 const step=Math.max(1,Math.ceil(across/(width/line)))
 const labels=[]
 for(let n=0;n<across;n+=step){
   if(n>0 && (across-n)/across*width<64)break
   labels.push('<span style="left:'+n/across*100+'%">'+n+'</span>')
 }
 ruler.innerHTML=labels.join('')+'<span>'+widthCm(across)+' cm</span>'
 ruler.style.setProperty('--tick',Math.max(3,step*width/across/5)+'px')
 const ctx=canvas.getContext('2d'), frame=ctx.createImageData(w,h)
 const palette=p.stripes.map(({yarn})=>cones.get(yarn).hex.match(/\w\w/g).map(x=>parseInt(x,16)))
 const pitch=Math.min(4.4*scale,Math.max(2.7*scale,w/count)), fringe=Math.round(Math.min(16*scale,h*.11))
 const tau=Math.PI*2
 let stripe=0, boundary=p.stripes[0].ends, prev=-1
 for(let x=0;x<w;x++){
   const end=(x+.5)*count/w
   const offset=end%stats.perSet
   if(offset<prev){stripe=0;boundary=p.stripes[0].ends}
   while(offset>=boundary && stripe+1<p.stripes.length)boundary+=p.stripes[++stripe].ends
   prev=offset
   const rgb=palette[stripe]
   const thread=(x+.5)/pitch
   const index=Math.floor(thread)
   const ripple=Math.sin(index*19.4)+Math.sin(index*2.713)
   const fray=fringe*(.68+.14*ripple)
   const long=Math.sin(4.22*x)*.022+Math.sin(index*1.33)*.018
   const warp=-Math.cos(thread*tau)
   for(let y=0;y<h;y++){
     const u=(y+.5)/pitch
     const loose=y>h-fringe
     const weft=-Math.cos(u*tau)
     const above=(Math.floor(u)+index)%2
     const edge=loose?warp:above?.80*warp+.20*weft:.72*weft+.28*warp
     const jitter=Math.sin(x*32.43+y*13.013)*.025 + Math.cos(x*3.76-y*33.73)*.018
     const fiber=(.93+long+jitter+edge*.129)*(loose?.985:1)
     const hem=(y>h-fringe-2*pitch&&y<=h-fringe)||(y>pitch&&y<2*pitch)
     const shine=loose?0:(above?.025:.10)*(.64+.46*weft)+(hem?.145:0)
     const i=4*(y*w+x)
     frame.data[i]=rgb[0]*fiber+shine*(245-rgb[0])
     frame.data[i+1]=rgb[1]*fiber+shine*(236-rgb[1])
     frame.data[i+2]=rgb[2]*fiber+shine*(216-rgb[2])
     frame.data[i+3]=(y>h-fringe+fray || y<.36*ripple*scale)?0:loose && warp<-.71?86:255
   }
 }
 ctx.putImageData(frame,0,0)
}
