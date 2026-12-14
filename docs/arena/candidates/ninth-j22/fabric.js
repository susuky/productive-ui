// Render the card in winding order. Work in end units even at partial-pixel scales.
export function paint(canvas,m,count,w,h) {
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d')
  const n=m.motif*count, pitch=w/n
  let segment=0,previous=-1
  for(let x=0;x<w;x++){
    const unit=(x+.5)/pitch
    const pos=unit%m.motif
    if(pos<previous) segment=0
    while(segment<m.segments.length-1 && pos>=m.segments[segment].end) segment++
    previous=pos
    ctx.fillStyle=m.segments[segment].color
    ctx.fillRect(x,0,1,h)
  }
  // Ribs of the warp and the fine, staggered glints of a plain weave.
  const thread=Math.max(1,Math.min(11,pitch))
  for(let j=0;j<w/thread;j++) {
    const x=j*thread
    if(thread>=2){
      const g=ctx.createLinearGradient(x,0,x+thread,0)
      g.addColorStop(0,'rgba(30,16,12,.23)')
      g.addColorStop(.22,'rgba(0,0,0,.04)')
      g.addColorStop(.55,'rgba(255,255,238,.095)')
      g.addColorStop(.86,'rgba(245,244,212,.01)')
      g.addColorStop(1,'rgba(40,18,10,.22)')
      ctx.fillStyle=g
      ctx.fillRect(x,0,thread,h)
    }
    for(let y=0;y<h;y+=4) {
      ctx.fillStyle=(j+y/4)%2?'rgba(252,249,230,.14)':'rgba(48,31,20,.085)'
      ctx.fillRect(x,y,thread,1)
      ctx.fillStyle='rgba(36,24,10,.065)'
      ctx.fillRect(x,y+1,thread,1)
    }
  }
  const shade=ctx.createLinearGradient(0,0,0,h)
  shade.addColorStop(0,'rgba(30,20,12,.12)')
  shade.addColorStop(.045,'rgba(30,20,12,0)')
  shade.addColorStop(.94,'rgba(30,20,12,0)')
  shade.addColorStop(1,'rgba(30,20,12,.12)')
  ctx.fillStyle=shade
  ctx.fillRect(0,0,w,h)
}

export function preview({canvas,ruler,selected,tip,zoom,pick,icon}) {
  let p,m,count,index=-1,single=false
  function mark(i) {
    index=i
    const s=m?.segments[index]
    selected.replaceChildren()
    if(!s) return
    for(let k=0;k<Math.min(count,canvas.clientWidth);k++){
      const b=document.createElement('span')
      b.style.left=(k+s.start/m.motif)*100/count+'%'
      b.style.width=(s.end-s.start)*100/(count*m.motif)+'%'
      selected.append(b)
    }
  }
  function draw(){
    if (!p) return
    count=single?1:p.repeat
    const scale=window.devicePixelRatio || 1
    const w=canvas.clientWidth
    paint(canvas,m,count,Math.round(w*scale),Math.round(canvas.clientHeight*scale))
    const detailed=w/count>=63
    ruler.replaceChildren()
    if (detailed) {
      for(let r=0;r<count;r++){
        const block=document.createElement('span')
        const start=r*m.motif+1,end=(r+1)*m.motif
        const range=start===end?start:start+'–'+end
        block.textContent=(w/count>=165?'Ends ':'')+range
        if (single) block.textContent='One repeat · '+m.motif+' ends'
        ruler.append(block)
      }
    } else {
      const block=document.createElement('span')
      block.textContent=m.motif+' ends × '+count+' repeats'
      ruler.append(block)
    }
    zoom.hidden=p.repeat===1
    zoom.innerHTML=single?icon('expand')+'<span>Full warp</span>':icon('zoom')+'<span>1 repeat</span>'
    zoom.setAttribute('aria-pressed',String(single))
    zoom.setAttribute('aria-label',zoom.title=single?'Show full warp':'Show one repeat')
    canvas.setAttribute('aria-label','Warp preview · '+count+' × '+m.motif+' ends. Left to right: '+p.stripes.map(s=>s.ends+' '+s.yarn).join(', '))
    mark(index)
  }
  function locate(e){
    const {left,width}=canvas.getBoundingClientRect()
    const x=e.clientX-left
    const end=Math.min(count*m.motif-1,Math.max(0,Math.floor(x*count*m.motif/width)))
    const off=Math.floor(end/m.motif)*m.motif
    const stripe=m.segments.find(s=>end-off<s.end)
    return {stripe,off,x,width}
  }
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||!m) return
    const {stripe:s,off,x,width}=locate(e)
    mark(s.index)
    tip.textContent='#'+(s.index+1)+' · '+p.stripes[s.index].yarn+' · Ends '+(s.start+1+off)+'–'+(s.end+off)
    tip.hidden=false
    tip.style.left=Math.max(6,Math.min(x-tip.offsetWidth/2,width-tip.offsetWidth-6))+'px'
  })
  canvas.addEventListener('pointerleave',()=>{ tip.hidden=true; mark(-1) })
  canvas.addEventListener('click',e=>{
    if(!m) return
    const i=locate(e).stripe.index
    tip.hidden=true
    pick(i)
    mark(i)
  })
  zoom.onclick=()=>{single=!single; draw()}
  new ResizeObserver(draw).observe(canvas)
  return {
    update(plan,metrics,reset=false){
      p=plan
      m=metrics
      if(reset||p.repeat===1) single=false
      index=-1
      tip.hidden=true
      draw()
    },mark
  }
}
