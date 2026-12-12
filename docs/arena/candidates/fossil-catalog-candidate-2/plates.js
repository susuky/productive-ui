// Stylized group plates. Engraved lines use polar coordinates for the coil and petals.
const ink = '#493421', ochre = '#c58a50', light = '#f4d5a1'
const path = (d,fill='none',stroke=ink,w=1) => '<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="'+fill+'"/>'
const circle = (x,y,r,fill=ink) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const round = n => Math.round(n*10)/10
const pt = (r,a,x=0,y=0) => [round(x+r*Math.cos(a)),round(y+r*Math.sin(a))].join(' ')
const repeat = (n,fn) => Array.from({length:n},(_,i) => fn(i)).join('')

function ammonite(fine, small) {
  const turns = fine ? 4.8 : 4.1
  const n = Math.floor(turns * (fine ? 62 : 41))
  const step = turns * Math.PI*2/n
  const growth = fine ? 0.134 : 0.112
  const core = Math.exp(-growth*2*Math.PI)
  let s = circle(0,0,small ? 26 : 5,small ? "#97643b" : ink)
  const start = small ? Math.floor(n/2) : 0
  for (let i=start; i<n; i++) {
    const end = (i-n)*step
    const a = end + .73
    const r = 102*Math.exp(end*growth)
    const b = r*core
    const rib = (p,lift=0) => 'M'+pt(b-0.8,a+p-.08)+'Q'+pt(b*1.23,a+p+.02)+' '+pt((b+r)*.5,a+p+.012)+'T'+pt(r+lift,a+p)
    const t = .55+.35*Math.cos(a+2.3)+.08*Math.sin(i*4.7)
    const c = [Math.round(134+t*101),Math.round(82+t*107),Math.round(47+t*85)].join(',')
    const fill = 'rgb('+c+')'
    const outer = pt(r*1.02,a+step)
    s += path(rib(-.01)+'Q'+pt(r*1.04,a+step*.4)+' '+outer+'L'+pt(b-1,a+step-.08)+'Z',fill,ink,.56)
    s += path(rib(step*.32,.6),'none',light,r*.012)
    s += path('M'+pt(b,a-.08)+'Q'+pt(b*1.15,a+.04)+' '+pt(b*1.41,a),'none','#71472c',r*.022)
    if (!small) {
      s += path(rib(step*.68,-.4),'none','#754c2e',r*.009)
      s += path('M'+pt(r*.8,a+.04)+'L'+pt(r*.99,a+.01),'none',light,r*.009)
      s += circle(...pt(b*1.22,a-.004).split(' '),r*.011,'#fff0c6')
    }
  }
  return ['-84 -98 189 174',s]
}

function bivalve() {
  let s = path('M-58 -65Q-17 -113 36 -73Q97 -21 69 46Q48 89 -23 84Q-64 76 -77 16Q-91 -20 -58 -65Z',ochre,ink,3)
  for (let i=0;i<43;i++) {
    const f=1-i/53
    const line = 'M-57 -62C'+[-24,-56-52*f, -41+174*f,-92+30*f, -41+116*f,-58+84*f].map(round).join(' ')+'Q'+[-41+80*f,-55+153*f,-43+14*f,-58+138*f].map(round).join(' ')+'Q'+[-42-66*f,-52+105*f,-57,-62].map(round).join(' ')
    s+=path(line,i%4===0?'#c28a54':i%2?'#e4b97c':'#f6daa6',i%3?'#895936':ink,i%3?.65:1.4)
  }
  s+=path('M-57 -62Q-24 -87 4 -59T-20 -19Q-53 -21 -42 -49T-21 -42T-38 -36',ochre,ink,2)
  return ['-87 -95 178 185',s]
}
function trilobite() {
  let s = path('M-60 -32C-71 128 71 128 60 -32Z','#956639',ink,2)
  for(let i=14;i>=0;i--) {
    const y=-32+i*7.4, w=62-.16*i*i
    const rib='M0 '+y+'q'+round(w*.65)+' 1 '+w+' 11q-4 -8 -1 -12Q25 '+(y-16)+' 0 '+(y-11)
    const r=path(rib,ochre,ink,1.5)+path('M0 '+(y-7)+'Q39 '+(y-9)+' '+(w-4)+' '+y,'none',light,2)
    s+=r+'<g transform="scale(-1 1)">'+r+'</g>'
    const a=22-.068*i*i
    s+=path('M-'+a+' '+(y-9)+'q'+a+' -10 '+(2*a)+' 0v7q-'+a+' 9 -'+(2*a)+' 0Z','#ad733e',ink,1.2)
    s+=path('M-'+(a-2)+' '+(y-8)+'q'+(a*.8)+' -5 '+(a*1.65)+' 0','none',light,2)
  }
  s+=path('M-68 -17C-75 -120 75 -120 68 -17Q22 -53 -9 -35Q-46 -37 -68 -17Z',ochre,ink,2)
  for(let i=0;i<6;i++) s+=path('M-65 -24C-62 '+(-107+i*3)+' 62 '+(-107+i*3)+' 65 -24','none',i%2?light:ink,1)
  s+=path('M-21 -36Q-10 -51 -24 -60Q0 -88 24 -60Q10 -51 21 -36Z','#a36a36',ink,1.6)
  for(let i=0;i<5;i++) s+=path('M-15 '+(-43-i*4)+'q15 -6 30 0','none',light,1.2)
  for(const x of [-32,32]) s+=circle(x,-50,10)+circle(x,-50,8,'#7f5032')+circle(x-2,-53,4,light)
  return ['-75 -94 150 185',s]
}
function echinoid() {
  let s=path('M0 -73C-64 -125 -136 36 0 92C136 36 64 -125 0 -73Z','#e1b273',ink,2)
  for(let i=0;i<5;i++) {
    let leaf=path('M0 0Q-23 -41 0 -66Q23 -41 0 0Z','#a67740',ink,1.4)
    for(let j=1;j<20;j++){
      const a=Math.sin(j/20*Math.PI)
      leaf+=circle(-7*a,-j*3.1,1.5,light)+circle(7*a,-j*3.1,1.5,light)
      leaf+=circle(26*a+.36*j,-j*2.7,1,'#815337')
    }
    leaf+=path('M0 0V-63','none','#f6d9ae',2)
    s+='<g transform="rotate('+i*72+')">'+leaf+'</g>'
  }
  return ['-88 -90 176 190',s+circle(0,0,4)]
}
const cache = new Map()
export function drawing(record, small=false) {
  const kind = record.group
  const fine = record.taxon.startsWith('Hildoceras')
  const id = kind + fine + small
  if (!cache.has(id)) {
    const [bounds,body] = kind === 'Trilobite' ? trilobite() : kind === 'Bivalve' ? bivalve() :
      kind === 'Echinoid' ? echinoid() : ammonite(fine,small)
    cache.set(id, '<svg aria-hidden="true" viewBox="'+bounds+'" stroke-linejoin="round" stroke-linecap="round" preserveAspectRatio="none">'+body+'</svg>')
  }
  return cache.get(id)
}

