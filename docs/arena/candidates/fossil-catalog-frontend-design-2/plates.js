// Field-guide engravings, one per group. All paths are local, schematic line art.
const images = new Map()
const { sin, cos, PI, exp } = Math
const path = (d, width = 1, fill = 'none') =>
  `<path d="${d}" stroke-width="${width}" fill="${fill}"/>`
const point = (x, y) => x.toFixed(2) + ' ' + y.toFixed(2)
const ink = '#164960'
const shell = '#e4f5ea'

function ammonite() {
  // Trace each fluted rib across one turn of a logarithmic spiral.
  const step = PI / 21
  const end = 2.04
  function at(t, u) {
    const r = 152 * exp(.106 * t) * (.513 + .487 * u)
    const angle = t + end + .12 * sin(u * PI) - .07 * u + .025 * sin(2 * PI * u)
    return point(17 + r * cos(angle), -16 + r * sin(angle))
  }
  let s = ''
  for (let i = -174; i < 0; i++) {
    const t = step * i
    const scale = exp(.106 * t)
    const cross = (angle, start, finish) => {
      const u = (finish - start) / 3
      return `C${at(angle, start + u)} ${at(angle, finish - u)} ${at(angle, finish)}`
    }
    s += path(`M${at(t,0)}${cross(t,0,1)}L${at(t + step,1)}${cross(t + step,1,0)}Z`, scale * 1.25, shell)
    for (const [offset, start, stop, weight] of [
      [.11,0,1,3.35], [.235,.02,.98,1.8], [.34,.08,.87,1.1],
      [.44,.22,.74,.8], [.58,.34,.55,.65], [.84,.04,.98,.9]
    ]) {
      const a = t + step * offset
      s += path(`M${at(a,start)}${cross(a,start,stop)}`, scale * weight)
    }
    for (const u of [0, .04, .08, .93, .965]) {
      s += path(`M${at(t,u)}L${at(t + step,u)}`, scale * 1.1)
    }
  }
  s += path(`M${at(0,0)}C${at(0,.33)} ${at(0,.66)} ${at(0,1)}Q-74 104 ${at(0,0)}`, 2, ink)
  return s
}

function bivalve() {
  let s = '<g transform="rotate(-26) translate(0 -4)">'
  const shape = 'M-48 -116C-10 -146 63 -92 85 -23C114 65 60 122 -8 125C-93 125 -119 46 -75 -5Q-41 -40 -50 -55C-76 -89 -51 -106 -23 -91C4 -77 -25 -54 -36 -71'
  s += path(shape + 'Z', 3, shell)
  for (let i = 0; i < 41; i++) {
    const t = 1 - i / 48
    s += `<g transform="translate(${-32 + 32*t} ${-74 + 74*t}) scale(${t})">`
    s += path('M-42 -107C33 -106 74 -49 87 15C95 90 12 147 -53 105Q-103 70 -76 4', 1.35 + sin(i * 2.5))
    s += '</g>'
  }
  for (let i = -9; i < 10; i++) {
    s += path(`M-29 -64Q${i * 6 + 18} 8 ${i * 7} ${106 - i*i*.53}`, .7)
  }
  return s + '</g>'
}

function trilobite() {
  let s = '<g transform="rotate(25)">'
  s += path('M-61 55C-62 143 62 143 61 55Z', 2, shell)
  for(let i=0; i<7; i++) {
    const h = 1 - i / 7
    s += path(`M${-58*h} 62Q0 ${159 - i*6} ${58*h} 62`, 2)
  }
  for(let i=10; i>=0; i--) {
    s += `<g transform="translate(0 ${i*12-54}) scale(${1 - i*i*.0028} 1)">`
    s += path('M-81 20Q-72 -13 -26 -9H26Q72 -13 81 20Q63 6 26 8H-26Q-63 6 -81 20Z', 2.3, shell)
    for(let j=0; j<3; j++) {
      s += path(`M-76 ${14-j*3}Q-52 ${2-j*3} -18 ${4-j*3}H18Q52 ${2-j*3} 76 ${14-j*3}`, 1.4-j*.3)
    }
    s += path('M-25 4Q0 14 25 4L21 -10Q0 -18 -21 -10Z', 2, shell)
    s += path('M-22 1Q0 11 22 1M-18 -3Q0 5 18 -3', 1.4)
    s += '</g>'
  }
  s += path('M-89 -26Q-85 -126 0 -126Q85 -126 89 -26Q56 -64 0 -53Q-56 -64 -89 -26Z', 3, shell)
  for (const dir of [-1,1]) {
    s += `<g transform="scale(${dir} 1)">`
    for(let i=0; i<7; i++) s += path(`M${85-i*3} ${-38-i*4}Q${76-i*2} -120 0 ${-122+i*4}`, 1.45)
    s += path('M35 -71Q58 -98 53 -66Q45 -56 35 -71', 2, ink)
    s += '</g>'
  }
  s += path('M-27 -60C-45 -136 45 -136 27 -60Q0 -49 -27 -60Z', 3, shell)
  for(let i=0; i<5; i++) s += path(`M-24 ${-62-i*7}q25 9 48 0`, 1.65)
  return s + '</g>'
}

function echinoid() {
  let s = '<g transform="rotate(22)">'
  const shape = 'M0 123C-130 71 -129 -135 0 -105C129 -135 130 71 0 123Z'
  s += path(shape, 2, shell)
  for (let i = 1; i < 24; i++) {
    s += `<g stroke-dasharray="1 ${i%4+2}" transform="scale(${1-i*.037})">${path(shape,1.7)}</g>`
  }
  s += '<g transform="translate(0 -14)">'
  for (const degrees of [0,65,147,213,295]) {
    s += `<g transform="rotate(${degrees})">`
    s += path('M0 0Q-33 -59 0 -82Q33 -59 0 0Z', 2, shell)
    for (let i = 1; i < 18; i++) {
      const x = 13 * sin(PI*i/18)
      s += path(`M${-x} ${-4*i-5}h${x*.57}M${x} ${-4*i-5}h${-x*.57}`,2.3)
    }
    s += '</g>'
  }
  return s + '</g></g>'
}

const shapes = { Ammonite: ammonite, Bivalve: bivalve, Trilobite: trilobite, Echinoid: echinoid }

export function illustration(record) {
  const img = document.createElement('img')
  img.alt = ''
  if (!images.has(record.group) && shapes[record.group]) {
    const body = shapes[record.group]()
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-144 -144 288 288" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
    images.set(record.group, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg))
  }
  if (images.has(record.group)) img.src = images.get(record.group)
  return img
}
