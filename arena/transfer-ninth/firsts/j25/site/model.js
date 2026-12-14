const source = file => fetch(new URL(file,import.meta.url)).then(r => r.text())
const [csv, towel, scarf] = await Promise.all(['cones.csv','breakwater.json','dusk.json'].map(source))
export const cones = new Map(csv.trim().split(/\r?\n/).slice(1).map(line=>{
  const [code, shade, hex, metres] = line.split(',')
  return [code,{code, shade, hex, cm:Math.round(Number(metres)*100)}]
}))
export const originals = [JSON.parse(towel),JSON.parse(scarf)]
export const fields = {
  name:['Plan name','', 'name'], endsPerCm:['Sett','ends/cm','positive'],
  pieces:['Pieces','','whole'],clothCm:['Cloth per piece','cm','positive'],
  takeUpPct:['Take-up','%','zero'],gapCm:['Gap between pieces','cm','zero'],
  loomCm:['Loom allowance','cm','zero'], repeat:['Repeat','','whole'], ends:['Ends','','whole']
}
export function check(field, n) {
  const type=fields[field][2]
  if(type==='name') return typeof n==='string' && n.trim() ? '' : 'Enter a plan name.'
  if(!Number.isFinite(n) || Math.abs(n)>Number.MAX_SAFE_INTEGER) return 'Enter a valid number.'
  if(type==='whole' && (!Number.isSafeInteger(n) || n<1)) return 'Enter a whole number of 1 or more.'
  if(type==='positive' && n<=0) return 'Enter a number greater than 0.'
  if(type==='zero' && n<0) return 'Enter 0 or more.'
  return ''
}
export function verify(p) {
  if(p?.schema!=='reed-warp/1') throw Error('Choose a reed-warp/1 JSON file.')
  for(const k of Object.keys(fields).filter(k=>k!=='ends')){
    const error=check(k,p[k])
    if(error) throw Error(fields[k][0]+' ('+k+'). '+error)
  }
  if(!Array.isArray(p.stripes)||!p.stripes.length) throw Error('Include at least one stripe.')
  p.stripes.forEach((s,i)=>{
    if(!cones.has(s?.yarn)) throw Error('Stripe '+(i+1)+' has an unknown yarn code ('+String(s?.yarn)+').')
    const error=check('ends',s.ends)
    if(error) throw Error('Stripe '+(i+1)+' ends. '+error)
  })
  return p
}
// Express decimal allowances on the same integer scale. Take the ceiling only after all additions.
function lengthCm(p){
  const fractions=[p.clothCm,p.takeUpPct,p.gapCm,p.loomCm].map(n=>{
    const [mantissa,power=0]=String(n).split('e')
    const shift=(mantissa.split('.')[1]?.length||0)-Number(power)
    return [BigInt(mantissa.replace('.','')),shift]
  })
  const digits=Math.max(0,...fractions.map(s=>s[1]))
  const scale=10n**BigInt(digits)
  const [cloth,take,gap,loom]=fractions.map(([a,d])=>a*10n**BigInt(digits-d))
  const pieces=BigInt(p.pieces)
  const denominator=100n*scale*scale
  const numerator=cloth*pieces*(100n*scale+take)+(gap*(pieces-1n)+loom)*100n*scale
  return Number((numerator+denominator-1n)/denominator)
}
export function calculate(p){
  const length=lengthCm(p)
  const unit=p.stripes.reduce((n,s)=>n+s.ends,0), total=unit*p.repeat
  const byCode=new Map()
  for(const s of p.stripes) byCode.set(s.yarn, (byCode.get(s.yarn)||0)+s.ends*p.repeat)
  const stock=Array.from(new Set([...byCode.keys(),...cones.keys()]),code=>{
    const cone=cones.get(code),ends=byCode.get(code)||0,need=length*ends
    return {...cone,ends,need,balance:cone.cm-need}
  })
  return {unit,total,length,width:total/p.endsPerCm,stock,short:stock.filter(s=>s.balance<0).length}
}
export const metres = n => (Math.abs(n)/100).toFixed(2)
export const fmt = n => n.toLocaleString('en-US',{maximumFractionDigits:3})
