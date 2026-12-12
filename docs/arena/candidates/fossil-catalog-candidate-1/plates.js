// Original vector plates. One illustrative form per fossil group, with
// differences in ribbing, turn and outline for related taxa.
const ink = '#593b28', shade = '#8f5f3c', light = '#ffebc1', clay = '#c69058'
const n = x => +x.toFixed(2)
const path = (d,fill='none',stroke=ink,width=1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const ellipse = (x,y,rx,ry,fill,stroke=ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}"/>`

function coil(keeled) {
  const end = Math.PI*5.7, step = Math.PI*2/(keeled ? 28 : 49)
  const at = (t,scale=1,turn=0) => {
    const r=scale*89*Math.exp(.15*(t-end)), a=t-end+0.86+turn
    return n(r*Math.cos(a))+' '+n(r*Math.sin(a))
  }
  let out = ellipse(0,0,6,6,ink)
  const curl = (t,bend=0) => {
    const k=keeled ? .18 : .085
    return `M${at(t,.39,bend)} Q${at(t,.53,k+bend)} ${at(t,.68,bend)} T${at(t,1,k*.12+bend)}`
  }
  for(let t=.01;t<end;t+=step) {
    const u=Math.min(t+step,end)
    const w=n(Math.exp(.15*(t-end)))
    out+=path(`M${at(t,.39)} L${at(t,1)} L${at(u,1)} L${at(u,.39)}Z`,clay,shade,.7)
    out+=path(curl(t), 'none', ink, 4.2*w)
      +path(curl(t,.021),'none',shade,3*w)
      +path(curl(t,.057),'none',light,2.8*w)
      +path(`M${at(t,.415)} L${at(u,.415)}`, 'none',ink,2.8*w)
      +path(`M${at(t,1)} L${at(u,1)}`, 'none',ink,2*w)
    for(const f of [.445,.471,.505,.55,.79,.89,.92,.955,.975])
      out+=path(`M${at(t,f)} L${at(u,f)}`,'none',f===.89 ? light:shade,.82*w)
    if(keeled) out+=path(`M${at(t,.62,.044)} Q${at(t,.8,.018)} ${at(t,1,.16)}`, 'none',ink,1.2*w)
  }
  return `<g transform="translate(-7 9) scale(1.12)">${out}${path(curl(end),'none',ink,3)}</g>`
}

function oyster() {
  let out=''
  for(let i=0;i<31;i++) {
    const s=1-i*.029, x=26-26*s, y=39-39*s
    const p=(u,v)=> n(x+u*s)+' '+n(y+v*s)
    const d=`M${p(-24,-77)} C${p(33,-95)} ${p(69,-26)} ${p(61,23)} Q${p(55,72)} ${p(25,82)} C${p(0,88)} ${p(-9,64)} ${p(-7,47)} Q${p(5,62)} ${p(12,41)} C${p(24,17)} ${p(-61,17)} ${p(-63,-38)} Q${p(-62,-70)} ${p(-24,-77)}Z`
    out+=path(d, i%3 ? (i%5 ? clay : shade) : light,ink,i%4?.8:1.7)
  }
  return `<g transform="rotate(28)">${out}</g>`
}

function bug() {
  let half=path('M0-83 Q68-82 65-15 L55 30 Q52 84 0 87Z',shade,ink,2)
  for(let i=0;i<13;i++) {
    const y=-31+i*8, w=57-Math.pow(i/13,3)*29
    half+=path(`M0 ${y} Q22 ${y+1} ${w-16} ${y+3} Q${w-5} ${y+3} ${w} ${y+18} Q${w-15} ${y+10} 0 ${y+11}Z`,clay,ink,1.5)
    half+=path(`M5 ${y+3} Q${w-5} ${y+5} ${w-4} ${y+12}`,'none',light,1.8)
    half+=path(`M15 ${y} Q28 ${y+6} 14 ${y+10} L0 ${y+9} V${y}Z`,clay,ink,1.5)
    half+=path(`M0 ${y+2} H12`,'none',light,2)
  }
  half+=path('M0-83 Q67-81 65-11 Q52-35 41-32 L0-30',clay,ink,2)
  for(let i=1;i<=4;i++) half+=path(`M0 ${-82+3*i} Q${65-i*2} -76 ${65-i*3} ${-17-i*5}`,'none',i===2?light:shade,1.7)
  half+=ellipse(29,-49,10,12,shade)+ellipse(30,-51,6,8,ink)+ellipse(32,-54,2,3,light)
  half+=path('M0-74 C29-74 11-56 20-42 Q24-30 0-29',clay,ink,2)
  for(let i=0;i<3;i++) half+=path(`M18 ${-57+i*10} l-12 3`,'none',ink,1.5)
  return `<g transform="rotate(25)">${half}<g transform="scale(-1 1)">${half}</g></g>`
}

function urchin() {
  let out=path('M0-70 C83-92 119 22 0 87 C-119 22 -83-92 0-70Z',clay,ink,2)
  for(let i=0;i<290;i++) {
    const a=i*2.39996, r=Math.sqrt(i)*4.15
    out+=ellipse(n(r*Math.cos(a)),n(r*Math.sin(a)),1.1,1.1,light,shade)
  }
  let petal=path('M0 0 Q-25-32 0-59 Q25-32 0 0',light,shade,2)
  for(let i=1;i<15;i++) {
    const w=n(9*Math.sin(i*.21))
    petal+=path(`M${-w} ${-4*i} h${w*2}`,'none',shade,.7)
    petal+=ellipse(w,-4*i,1.2,1.2,shade)+ellipse(-w,-4*i,1.2,1.2,shade)
  }
  for(let i=0;i<5;i++)out+=`<g transform="rotate(${72*i})">${petal}</g>`
  return out
}
const plates=new Map()
export function plate(group,taxon='') {
  const key=group+'-'+taxon.startsWith('Hildoceras')
  if(!plates.has(key)) {
    const form=group==='Bivalve'?oyster():group==='Trilobite'?bug():group==='Echinoid'?urchin():coil(taxon.startsWith('Hildoceras'))
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-97 -97 194 194" stroke-linejoin="round" stroke-linecap="round">${form}</svg>`
    plates.set(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
  }
  return plates.get(key)
}
