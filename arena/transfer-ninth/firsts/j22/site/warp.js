export const fields = [
  ['endsPerCm','Sett','ends/cm','positive'],
  ['clothCm','Cloth per piece','cm','positive'],
  ['pieces','Pieces','','whole'],
  ['gapCm','Gap between pieces','cm','nonnegative'],
  ['loomCm','Loom waste','cm','nonnegative'],
  ['takeUpPct','Take-up','%','nonnegative']
]

export const fresh = () => ({
  schema:'reed-warp/1',name:'Untitled',endsPerCm:8,clothCm:100,pieces:1,gapCm:0,loomCm:50,takeUpPct:5,
  repeat:1,stripes:[{yarn:'C01',ends:8}]
})

export function problem(n,kind) {
  if (!Number.isFinite(n)) return 'Enter a number.'
  if (kind==='whole' && (!Number.isSafeInteger(n)||n<1)) return 'Use a whole number of 1 or more.'
  if (kind==='nonnegative' ? n<0 : n<=0) return kind==='nonnegative'?'Use zero or more.':'Use a number above zero.'
  return ''
}

// Each stripe remains a separate instruction, including adjacent stripes in the same lot.
export function measure(p,cones) {
  const cloth=p.clothCm*p.pieces
  const takeUp=cloth*p.takeUpPct/100
  const gaps=p.gapCm*(p.pieces-1)
  const raw=cloth+takeUp+gaps+p.loomCm
  // Eliminate binary arithmetic noise at exact centimetre boundaries.
  const length=Math.ceil(Number(raw.toPrecision(14)))
  const used=new Map()
  let motif=0
  const segments=p.stripes.map(({yarn,ends},index)=>{
    const start=motif
    motif+=ends
    if (!used.has(yarn)) used.set(yarn,{...cones.get(yarn),ends:0})
    used.get(yarn).ends+=ends*p.repeat
    return {index,start,end:motif,color:cones.get(yarn).hex}
  })
  const ends=motif*p.repeat, width=ends/p.endsPerCm, pull=length*ends
  const lots=[...used.values()].map(lot=>{
    const cm=lot.ends*length
    return {...lot,pull:cm,left:lot.have-cm}
  })
  const short=lots.filter(lot=>lot.left<0)
  return {cloth,takeUp,gaps,raw,length,motif,ends,width,pull,lots,short,segments}
}

export function check(p,cones) {
  if (p?.schema!=='reed-warp/1') return 'Choose a reed-warp/1 JSON plan.'
  if (typeof p.name!=='string'||!p.name.trim()) return 'Enter a plan name.'
  for (const [key,label,,kind] of [...fields,['repeat','Repeats','','whole']]) {
    const reason=problem(p[key],kind)
    if (reason) return label+' · '+reason
  }
  if (!Array.isArray(p.stripes)||!p.stripes.length) return 'Add at least one stripe.'
  for (const [i,s] of p.stripes.entries()) {
    if (!cones.has(s?.yarn)) return 'Stripe '+(i+1)+' · Unknown yarn code '+String(s?.yarn??'(missing)')+'.'
    const reason=problem(s.ends,'whole')
    if (reason) return 'Stripe '+(i+1)+' ends · '+reason
  }
  const m=measure(p,cones)
  if (!Number.isSafeInteger(m.pull)||!Number.isFinite(m.width)) return 'Plan exceeds the supported length or width.'
  return ''
}
