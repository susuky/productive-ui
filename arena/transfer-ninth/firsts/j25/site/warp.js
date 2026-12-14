import {cones} from './model.js'

export function stripeAt(plan, unit, single, position) {
  const x=(position*(single?1:plan.repeat)%1)*unit
  let end=0
  return plan.stripes.findIndex(s=>(end+=s.ends)>x)
}

// Each warp end catches a different part of the weft at the next pick.
// Draw at the output resolution so the physical spacing survives a resize.
export function paint(canvas,plan,calc,single,selected) {
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h) return
  const d=devicePixelRatio
  canvas.width=Math.round(w*d)
  canvas.height=Math.round(h*d)
  const ctx=canvas.getContext('2d')
  ctx.scale(d,d)
  const repeats=single?1:plan.repeat
  const band=w/repeats
  const step=band/calc.unit
  const top=h>100?13:7, bottom=h-3
  const point=[]
  let offset=0
  for(const stripe of plan.stripes){
    const a=offset
    offset+=stripe.ends
    point.push({x:a*step,dx:stripe.ends*step,color:cones.get(stripe.yarn).hex})
  }
  if(repeats>w) {
    for(let x=0;x<w;x++){
      const idx=stripeAt(plan,calc.unit,single,(x+.5)/w)
      ctx.fillStyle=point[idx].color
      ctx.fillRect(x,top,1,bottom-top)
    }
  }else{
    for(let i=0;i<repeats;i++){
      for(const stripe of point){
        ctx.fillStyle=stripe.color
        ctx.fillRect(i*band+stripe.x,top,stripe.dx+.3,bottom-top)
      }
    }
  }
  const pitch=step>=1.8?Math.min(step,7):Math.max(step,1.5)
  const pick=Math.max(2.2,pitch*.86)
  const fiber=ctx.createLinearGradient(0,0,1,0)
  fiber.addColorStop(0,'#1f160c60')
  fiber.addColorStop(.18,'#1f160c11')
  fiber.addColorStop(.37,'#ffffff3a')
  fiber.addColorStop(.69,'#ffffff0b')
  fiber.addColorStop(1,'#1f160c30')
  for(let i=0;i<w/pitch;i++){
    const x=i*pitch
    const variation=Math.sin(i*443.39)
    const shade=point[stripeAt(plan,calc.unit,single, Math.min((x+pitch/2)/w,.9999999))].color
    const fringe=top*(.25+.18*variation+.14*Math.cos(i*2.4))
    ctx.fillStyle=shade
    ctx.fillRect(x+.13*pitch,fringe,pitch*.74,top-fringe+1)
    ctx.save()
    ctx.translate(x,0)
    ctx.scale(pitch,1)
    ctx.fillStyle=fiber
    ctx.fillRect(.13,fringe,.74,top-fringe)
    ctx.fillRect(0,top,1,bottom-top)
    ctx.restore()
    ctx.fillStyle=variation>0?'#fff1':'#2917010c'
    ctx.fillRect(x,top,pitch,bottom-top)
    for(let j=i%2;j<(bottom-top-1)/pick;j+=2){
      const y=top+j*pick
      ctx.fillStyle='rgba(243,228,200,'+(.22+variation*.05)+')'
      ctx.fillRect(x-pitch*.12,y,pitch*1.24,pick*.58)
      ctx.fillStyle='#231c181f'
      ctx.fillRect(x-pitch*.16,y+pick*.56,pitch*1.3,pick*.23)
    }
  }
  const depth=ctx.createLinearGradient(0,top,0,bottom)
  depth.addColorStop(0,'#3e26133a')
  depth.addColorStop(.025,'#fffcf430')
  depth.addColorStop(.13,'#f9f3ed09')
  depth.addColorStop(.72,'#7b562805')
  depth.addColorStop(.965,'#fff8e61c')
  depth.addColorStop(1,'#301e1459')
  ctx.fillStyle=depth
  ctx.fillRect(0,top,w,bottom-top)
  if(point[selected] && band>6){
    const s=point[selected]
    for(let i=0;i<repeats;i++){
      const x=i*band+s.x+s.dx/2
      const size=Math.min(6,band*.4)
      ctx.beginPath()
      ctx.moveTo(x-size,bottom+2)
      ctx.lineTo(x,bottom-7)
      ctx.lineTo(x+size,bottom+2)
      ctx.closePath()
      ctx.lineWidth=2
      ctx.strokeStyle='white'
      ctx.stroke()
      ctx.fillStyle='#143f35'
      ctx.fill()
      if(s.dx>6) {
        ctx.strokeStyle='#ffffffdb'
        ctx.lineWidth=1.5
        ctx.strokeRect(x-s.dx/2+1,top+1,s.dx-2,bottom-top-2)
      }
    }
  }
  const rail=canvas.nextElementSibling
  const widths=single?point.map(p=>p.dx):null
  const pieces=single?point.length:repeats
  rail.replaceChildren()
  if(pieces>w/10){
    rail.textContent=single?pieces+' stripes':pieces+' repeats'
  }else {
    for(let i=0;i<pieces;i++){
      const item=document.createElement('span')
      const size=single?widths[i]:band
      item.style.width=(100*size/w)+'%'
      item.textContent=size>=String(i+1).length*8+5?i+1:''
      if(single&&selected===i) item.className='selected'
      rail.append(item)
    }
  }
}
