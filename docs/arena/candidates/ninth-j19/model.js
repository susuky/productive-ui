export async function studio(){
  const [cones,...plans]=await Promise.all(['cones.csv','breakwater.json','dusk.json'].map(async file=>{
    const r=await fetch('./studio/'+file)
    if(!r.ok) throw Error('Could not open '+file)
    return file.endsWith('json') ? r.json() : r.text()
  }))
  const lots=new Map(cones.trim().split(/\r?\n/).slice(1).map(row=>{
    const [code,name,hex,m]=row.split(',')
    return [code,{code,name,hex,stock:Math.round(Number(m)*100)}]
  }))
  return {lots,plans}
}

export const fields={
  endsPerCm:['Sett','ends/cm','positive'],
  pieces:['Pieces','','integer'],
  clothCm:['Cloth per piece','cm','positive'],
  gapCm:['Gap between pieces','cm'],
  loomCm:['Loom waste','cm'],
  takeUpPct:['Take-up','%']
}
export function problem(field, value){
  const [label,,kind]=fields[field]||[field,'','integer']
  if(!Number.isFinite(value)) return 'Enter a number for '+label.toLowerCase()+'.'
  if(kind==='integer' && !(Number.isSafeInteger(value)&&value>=1)) return label+' must be a positive whole number.'
  if(kind==='positive' && value<=0) return label+' must be greater than zero.'
  if(value<0) return label+' cannot be negative.'
  return ''
}

export function validate(p,lots){
  if(!p || p.schema!=='reed-warp/1') throw Error('Choose a reed-warp/1 JSON plan.')
  if(typeof p.name!=='string'|| !p.name.trim()) throw Error('The plan needs a name.')
  for(const field of [...Object.keys(fields),'repeat']){
    const error=problem(field,p[field])
    if(error) throw Error(error)
  }
  if(!Array.isArray(p.stripes)||!p.stripes.length)throw Error('Include at least one stripe.')
  p.stripes.forEach((s,i)=>{
    if(!s||!lots.has(s.yarn))throw Error('Stripe '+(i+1)+' needs a yarn code from the studio inventory.')
    const error=problem('Ends',s.ends)
    if(error)throw Error('Stripe '+(i+1)+' · '+error)
  })
  const m=measure(p,lots)
  if(!Number.isSafeInteger(m.total)||!Number.isFinite(m.width)||!(m.width>0)) throw Error('Reduce the warp dimensions to fit the planner.')
  return p
}

// Keep the decimal factors exact through the single centimetre ceiling.
function fraction(value){
  const [mantissa,exp=0]=String(value).split('e')
  const [n,d='']=mantissa.split('.')
  const shift=exp-d.length
  return [BigInt(n+d)*10n**BigInt(Math.max(0,shift)),10n**BigInt(Math.max(0,-shift))]
}
function length(p){
  const [c,u]=fraction(p.clothCm), [t,v]=fraction(p.takeUpPct)
  const [g,w]=fraction(p.gapCm), [l,x]=fraction(p.loomCm)
  const pieces=BigInt(p.pieces)
  const denominator=u*v*100n*w*x
  const numerator=c*pieces*(v*100n+t)*w*x + ((pieces-1n)*g*x+l*w)*u*v*100n
  return Number((numerator+denominator-1n)/denominator)
}
export function measure(p,lots){
  const perEnd=length(p), byLot=new Map()
  let base=0
  for(const {yarn,ends} of p.stripes){
    base+=ends
    if(!byLot.has(yarn)) byLot.set(yarn,{...lots.get(yarn),ends:0})
    byLot.get(yarn).ends+=ends*p.repeat
  }
  const count=base*p.repeat
  const rows=Array.from(byLot.values(),r=>({...r,need:r.ends*perEnd, balance:r.stock-r.ends*perEnd}))
  return {perEnd, base, count, width:count/p.endsPerCm, total:count*perEnd, rows, short:rows.filter(r=>r.balance<0)}
}
export const metres=cm=>(cm/100).toFixed(2)
export const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:4,useGrouping:false})||'0'

