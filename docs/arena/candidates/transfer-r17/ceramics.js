// The artwork sits inside the measured rectangle. It never participates in hit testing.
function ceramic(piece, side = false) {
  const kind = /bowl/i.test(piece.name) ? 'bowl' : /plate/i.test(piece.name) ? 'plate'
    : /vase/i.test(piece.name) ? 'vase' : /cup/i.test(piece.name) ? 'cup' : 'plain'
  const [body, shadow, light, edge] = {
    bowl: ['#ce6b41','#853a22','#f7ae77','#ffd7aa'],
    plate:['#478681','#204e4e','#96bfaa','#e8e4c0'],
    vase: ['#536690','#202d4a','#adbeda','#e8e4de'],
    cup: ['#dfa235','#955115','#f7cb6f','#fff3cd'],
    plain:['#a87d63','#603e30','#e3c19b','#fff3cd']
  }[kind]
  const outline = {
    bowl:'M6 34 Q8 69 40 77 L40 82 H60 V77 Q92 69 94 34Z',
    plate:'M1 53 Q10 66 30 68 V72 H70 V68 Q90 66 99 53Z',
    vase:'M40 8 H60 Q55 28 69 40 C84 56 71 78 63 93 H37 C29 78 16 56 31 40 Q45 28 40 8Z',
    cup:'M12 24 H75 L70 79 Q44 84 18 79Z',plain:'M20 24 H80 V76 H20Z'
  }
  const stripes = {
    bowl: 'M10 48 Q50 54 90 48 M13 54 Q50 60 87 54',
    plate: 'M4 57 Q50 62 96 57',
    vase: 'M28 47 Q50 53 72 47 M26 54 Q50 60 74 54 M27 61 Q50 67 73 61',
    cup: 'M15 38 Q44 42 73 38 M16 44 Q44 48 72 44', plain:''
  }
  if(side) return `<svg viewBox="0 0 100 100" aria-hidden="true">
    ${kind==='cup'?'<path d="M70 32C102 21 101 65 69 64" stroke="'+body+'" stroke-width="9" fill="none"/>':''}
    <path d="${outline[kind]}" fill="${body}" stroke="${shadow}" stroke-width="2" />
    <path d="${stripes[kind]}" stroke="${edge}" fill="none" stroke-width="3"/>
    </svg>`
  const lid = kind==='plate' ? '<i class="slip"></i>' : ''
  return `<span aria-hidden="true" class="ware ${kind}" style="--glaze:${body};--low:${shadow};--sun:${light};--rim:${edge}">${lid}<i class="well"></i></span>`
}
