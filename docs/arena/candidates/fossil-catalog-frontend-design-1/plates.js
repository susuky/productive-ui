// Original identification sketches for the catalog. Qualitative, not to scale.
const pi = Math.PI
const round = n => Number(n.toFixed(2))
const point = (x, y) => round(x) + ',' + round(y)
const polar = (a,r) => point(r*Math.cos(a),r*Math.sin(a))
const repeat = (n,draw) => Array.from({length:n},(_,i) => draw(i)).join('')
const path = (d,fill='none',w=1,stroke='currentColor') =>
  '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const ellipse = (cx,cy,rx,ry,fill,w=1) => '<ellipse cx="'+round(cx)+'" cy="'+round(cy)+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="currentColor" stroke-width="'+w+'"/>'
const transform = (t,children) => '<g transform="'+t+'">'+children+'</g>'
const mirror = draw => draw+transform('scale(-1 1)',draw)
const cream = '#fff0c8'
const umber = '#443524'

function ammonite(species) {
  const keel = species === 'PF-2105'
  const end = species === 'PF-2103' ? 0.40 : 0.91
  const start = end - 9*pi
  const slope = keel ? .145 : .111
  const radius = a => 115*Math.exp((a-end)*slope)
  const inner = Math.exp(-2*pi*slope)
  const ribs = keel ? 112 : 184
  const pt = (a,t) => polar(a + (keel ? .08*Math.sin(7*t) : .044*Math.sin(4.8*t)),radius(a)*(inner+(1-inner)*t))
  const curve = (a,left,right) => 'M'+pt(a,left)+repeat(10,i=>'L'+pt(a,left+(right-left)*(i+1)/10))
  // Broad shadows fall toward the umbilicus and the edge of each whorl.
  const shell = repeat(ribs,i=>{
    const a = start + i*(end-start)/ribs
    const b = a+(end-start)/ribs
    const step = b-a
    const light = Math.cos(a+2.3)
    const base = keel ? 46 : 54
    const color = (l,s=45) => 'hsl('+(keel?28:34)+' '+s+'% '+round(l+light*11+4*Math.sin(31*i))+'%)'
    const thickness = radius(b)/100
    let rib = path('M'+pt(a,-.03)+'L'+pt(a,1)+'Q'+pt(a+.45*step,1.03)+' '+pt(b,1)+'L'+pt(b,-.03)+'Z',color(base),.65)
    rib += repeat(9,j=>{
      const t = j/9
      const next = (j+1)/9
      const tone = 28+Math.sin(pi*t)*34+(keel?-7:0)
      const d = 'M'+pt(a,t)+'L'+pt(a+step,t)+'L'+pt(b,next)+'L'+pt(a,next)+'Z'
      return path(d,color(tone),.45,color(tone))
    })
    rib += path(curve(a+.08*step,0,1), 'none',thickness*3.2,color(25))
    rib += path(curve(a+.28*step,.1,.96),'none',thickness*2,color(87))
    rib += path(curve(a+.43*step,.3,.89),'none',thickness*.76,color(77))
    rib += path(curve(a+.65*step,.47,1),'none',thickness*1.3,color(31))
    rib += path(curve(a+.77*step,.6,.99),'none',thickness*.84,color(80))
    rib += path('M'+pt(a,1)+'Q'+pt(a+.46*step,1.04)+' '+pt(b,1),'none',.9)
    rib += path('M'+pt(a,.06)+'L'+pt(b,.08),'none',thickness*1.6)
    return rib
  })
  return transform('translate(-12 -3) scale(1 .89)',ellipse(0,0,9,9,umber)+shell+
    path(curve(end,1,0)+'Q'+polar(end+.13,85)+' '+pt(end,1)+'Z',umber,1)+path(curve(end-.014,.15,.89),'none',1.6,cream))
}

function oyster(pair) {
  // Use nested growth contours surrounding the incurved hinge.
  let ridges=''
  for(let i=42;i>=0;i--){
    const n=i/42, x=-43+38*n, y=-54+69*n
    const w=9+63*n, h=16+54*n
    const p=(dx,dy)=>point(x+w*dx,y+h*dy)
    const line='M'+p(-.04,-1)+'C'+p(.53,-1.18)+' '+p(.98,-.67)+' '+p(1,.26)+'S'+p(.23,1.17)+' '+p(-.43,.86)+'C'+p(-1.23,.59)+' '+p(-1.06,-.35)+' '+p(-.65,-.34)+'Q'+p(-.25,-.25)+' '+p(-.04,-1)
    const light=44+Math.sin(n*pi)*33+Math.sin(n*63)*9
    ridges+=path(line,'hsl(29 29% '+round(light)+'%)', i%4? .7:1.7)+transform('translate(0 -1)',path(line,'none',.57,cream))
  }
  ridges+=path('M-47 -65C-55 -45 -19 -41 -27 -62C-30 -73 -49 -61 -41 -55C-37 -52 -33 -57 -36 -60','#947354',2)
  return transform(pair?'rotate(29) scale(.91)':'rotate(-39)',(pair?transform('translate(14 -10)',ridges):'')+ridges)
}

function trilobite(enrolled) {
  const ribs = repeat(14,i=>{
    const y=-31+i*7.6
    const w=54-25*(i/14)**2
    return transform('translate(0 '+y+') scale('+w/54+' 1)',
      mirror(path('M8 -6 Q33 -8 48 2 L53 15 Q37 6 12 7Z','#757a73',1.7)+
        path('M11 -3 Q35 -4 47 4 M18 1 Q39 3 47 7','none',1.7,'#d5c9a6')+
        path('M17 3 Q40 4 49 10 M19 -6 L21 6'))+
      path('M-16 -5 Q0 -10 16 -5L15 4Q0 10 -15 4Z','#858e80',1.5)+
      path('M-10 -4Q0 -7 11 -4','none',2,cream))
  })
  const head = path('M-56 -8Q-63 -84 0 -84Q63 -84 56 -8Q38 -34 0 -26Q-38 -34 -56 -8Z','#848679',2)+
    mirror(repeat(8,i=>path('M'+point(54-i*2,-20-i*2)+' Q'+point(55-i*3,-67+i*1.5)+' 0 -79','none',.85,i%2?umber:cream))+
    ellipse(30,-47,9,13,'#433d31')+ellipse(29,-48,6,10,'#b0a98e')+ellipse(29,-48,3,7,'#5f5441')+
    path('M16 -33Q40 -33 48 -25M6 -38Q38 -37 48 -29','none',1.6,cream))+
    path('M-15 -30C-26 -75 -16 -75 0 -75C16 -75 26 -75 15 -30Z','#a3997e',2)+
    repeat(6,i=>path('M-17 '+(-40-i*5)+'q16 9 34 0','none',1.5,i%2?cream:umber))
  return transform(enrolled?'rotate(-27) scale(1.14 .82)':'rotate(23)',ellipse(0,30,40,54,'#6f7469')+ribs+head)
}

function echinoid() {
  const heart = 'M0 -61 C-50 -106 -103 -17 -65 36 C-53 54 -20 78 0 82 C20 78 53 54 65 36 C103 -17 50 -106 0 -61Z'
  const specks=repeat(310,i=>{
    const a=i*2.39996,r=Math.sqrt(i)*3.9
    return ellipse(r*Math.cos(a),r*Math.sin(a),1,1,'#cab784',.5)
  })
  const petal=mirror(path('M0 0Q-21 -36 0 -59Q-9 -34 0 0','#bba171')+
    repeat(14,j=>ellipse(-9*Math.sin(j*pi/14),-j*4,1.62,1.3,'#635342',.5)))
  return transform('rotate(22)',path(heart,'#e4ce9f',2)+specks+transform('translate(0 -8)',
    [-116,-61,0,61,116].map(a=>transform('rotate('+a+')',petal)).join(''))+ellipse(0,-8,6,5,umber))
}

const drawings = new Map()
export function plate(record) {
  const {id,group}=record
  if (!drawings.has(id)){
    let drawing
    if (group==='Ammonite') drawing=ammonite(id)
    if (group==='Trilobite') drawing=trilobite(id==='PF-2104')
    if (group==='Bivalve') drawing=oyster(id==='PF-2107')
    if (group==='Echinoid') drawing=echinoid()
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-112 -97 224 194" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" color="#302e27">'+drawing+'</svg>'
    drawings.set(id,URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})))
  }
  return drawings.get(id)
}
