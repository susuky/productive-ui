// Schematic engravings identify the four groups. Only the measurement bars encode size.
const paths = {
  catalog: 'M3 4h18v6H3ZM3 14h18v6H3ZM10 7h4M10 17h4',
  tray: 'M3 10l2-6h14l2 6v9H3ZM3 10h5l2 3h4l2-3h5',
  back: 'M20 12H4m7-7-7 7 7 7',
  search: 'M17 10a7 7 0 1 0-14 0 7 7 0 0 0 14 0Zm-2 5 6 6',
  pin: 'M19 10c0 4-7 11-7 11S5 14 5 10a7 7 0 1 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  edit: 'm4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM14 6l4 4',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  plus: 'M5 12h14M12 5v14',
  check: 'm4 12 5 5L20 6',
  remove: 'M5 5l14 14M19 5 5 19',
  mark: 'M20 16C17 24 4 23 2.8 13 2 5 10 0 17 4 23 7 21 16 15 17 10 18 6 14 8 10c2-3 6-3 7 0 1 2-1 4-3 3M4 16l4-2M3 11l4 .4M6 5l3 4M11 3l.2 4m5-3-2 4m6 0-5 2m5 3-4-1'
}
export const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="currentColor" stroke-width="1.8"><path d="${paths[name]}"/></svg>`

const path = (d,w=1,fill='none')=> `<path d="${d}" stroke-width="${w}" fill="${fill}"/>`
const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const mirrored = d => d+`<g transform="translate(100 0) scale(-1 1)">${d}</g>`
const point = (x,y) => x.toFixed(1)+' '+y.toFixed(1)
function coil() {
  const turn = 2*Math.PI
  const spiral = (a,s=1) => {
    const r = 49*Math.exp(.143*a)*s
    return point(48+r*Math.cos(a+.63),54+r*Math.sin(a+.63))
  }
  const line = (s,w) => path('M'+repeat(345,i=>spiral((i-344)*.058,s)+' '),w)
  const ribs = repeat(116,i=>{
    const a = -i*.135
    const segment = b=>'M'+spiral(b,.423)+' C'+spiral(b+.27,.56)+' '+spiral(b-.09,.77)+' '+spiral(b+.02)
    return path(segment(a),1.52*Math.exp(.1*a))+path(segment(a-.048),.55*Math.exp(.07*a))
      +path('M'+spiral(a-.079,.98)+' Q'+spiral(a-.18,.71)+' '+spiral(a+.006,.63),.45)
  })
  return line(1,1.9)+line(.945,.6)+line(.905,.44)+line(.445,.67)+ribs
}

function trilobite() {
  const half = path('M50 4 Q18 4 14 33L18 67Q22 96 50 96',2)
    +path('M50 10C31 9 46 29 33 33Q44 35 50 34M50 7Q24 7 16 31Q27 20 33 27Q26 29 21 34L14 35',1.5)
    +path('M33 19q-6-4-8 3q2 3 8-3',1.7)
    +repeat(7,i=>path(`M${29+i*1.6} 14q-3 2 -2 4`,.65))
    +repeat(11,i=>{
        const y=36+4.6*i, x=14+i*.55+Math.max(0,i-6)**2*.34, m=38+i*.37
        return path(`M50 ${y}q-11 -1 ${m-50} 1 Q${x+6} ${y-2} ${x} ${y+5} Q${x+9} ${y+.3} ${m} ${y+4}l-1-3 Q44 ${y} 50 ${y+1.7}`,1.1)
          +path(`M${m-2} ${y+2}l${x+7-m} .6`,.56)
      })
    +repeat(4,i=>path(`M50 ${86+i*2.5}q-8 0 ${-11+i} -1L${32+i*3} ${89+i*1.55}`))
  return mirrored(half)
}

function echinoid() {
  const shell = 'M50 93C33 93 9 71 9 46Q11 2 50 12Q89 2 91 46C91 71 67 93 50 93Z'
  return path(shell,2)+`<g transform="translate(2.5 2.5) scale(.95)">${path(shell,.55)}</g>`+
    repeat(5,i=>`<g transform="rotate(${i*72+180} 50 45)">${mirrored(path('M50 44Q36 24 50 12M50 43Q42 25 50 13',1.35)
      +repeat(11,j=>path(`M${48-4*Math.sin(j*.31)} ${16+2.3*j}l2 1`,.95)))}</g>`)
    +repeat(11,i=>repeat(14+i*3,j=>path('M'+point(50+(.8+i*3.25)*Math.cos(j*2.4),48+(.8+i*3.5)*Math.sin(j*2.4))+'h.35',.78)))
}

function valve() {
  const contour = 'M25 25 C40 -1 84 11 88 50 Q90 92 43 91 Q3 87 14 51 Q26 31 43 44 Q54 54 37 58 Q27 58 32 49'
  return `<g transform="rotate(-32 50 50)">${path(contour,2)}${repeat(26,i=>{
    const s = .98-i*.032
    return `<g transform="translate(${38*(1-s)} ${48*(1-s)}) scale(${s} ${s})">${path(contour,i%4?1:2.4)}</g>`
  })}${repeat(42,i=>path('M'+point(45+41*Math.cos(i*.147),50+39*Math.sin(i*.147))+'Q38 35 36 50',.44))}</g>`
}

const figures = {Ammonite:coil, Trilobite:trilobite, Bivalve:valve, Echinoid:echinoid}
export const symbols = `<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs>${Object.entries(figures).map(([name,fn])=>`<symbol id="${name}" viewBox="0 0 100 100" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">${fn()}</symbol>`).join('')}</defs></svg>`
export const illustration = group=> figures[group]?`<svg aria-hidden="true" viewBox="0 0 100 100"><use href="#${group}"/></svg>`:''

