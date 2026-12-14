export const fields = {
  endsPerCm:['Sett','ends/cm'],
  pieces:['Pieces',''],
  clothCm:['Cloth per piece','cm'],
  takeUpPct:['Take-up','%'],
  gapCm:['Gap between pieces','cm'],
  loomCm:['Loom waste','cm']
}
export const label = key => key.startsWith('ends.') ? 'Stripe '+(+key.split('.')[1]+1)+' ends' : key==='repeat' ? 'Repeat' : fields[key][0]
export const whole = key => key==='pieces'||key==='repeat'||key.startsWith('ends.')
export function error(key,value) {
 const isCount = whole(key), zeroAllowed = ['gapCm','loomCm','takeUpPct'].includes(key)
 const valid=typeof value==='number' && Number.isFinite(value) && value<=Number.MAX_SAFE_INTEGER && (zeroAllowed ? value>=0 : value>0) && (!isCount || Number.isSafeInteger(value))
 if(!valid) return label(key)+(isCount?' must be a positive whole number.':zeroAllowed?' must be zero or greater.':' must be greater than zero.')
}
export async function loadData(){
 const [loom,scarf,csv]=await Promise.all([fetch('records/breakwater.json').then(r=>r.json()),fetch('records/dusk.json').then(r=>r.json()),fetch('records/cones.csv').then(r=>r.text())])
 const cones=new Map(csv.trim().split(/\r?\n/).slice(1).map(row=>{
   const [yarn,shade,hex,m]=row.split(',')
   return [yarn,{yarn,shade,hex,cm:Math.round(Number(m)*100)}]
 }))
 return {examples:[loom,scarf],cones}
}
// Evaluate all of the cloth, take-up, gaps and loom waste as exact decimal
// fractions. Only the final length per end is rounded up.
function decimal(n) {
 const [digits,exp=0]=String(n).split('e')
 const places=(digits.split('.')[1]?.length || 0)-Number(exp)
 const value=BigInt(digits.replace('.',''))
 return places>=0?[value,10n**BigInt(places)]:[value*10n**BigInt(-places),1n]
}
function length(p) {
 const [cloth,a]=decimal(p.clothCm), [take,b]=decimal(p.takeUpPct), [gap,c]=decimal(p.gapCm), [waste,d]=decimal(p.loomCm)
 const pieces=BigInt(p.pieces)
 const denominator=a*100n*b*c*d
 const numerator=cloth*pieces*(100n*b+take)*c*d + (pieces-1n)*gap*a*100n*b*d + waste*a*100n*b*c
 return Number((numerator+denominator-1n)/denominator)
}
export function calculate(p,cones) {
 const lengthCm=length(p)
 const perSet=p.stripes.reduce((s,row)=>s+row.ends,0)
 const ends=perSet*p.repeat, total=lengthCm*ends
 const width=ends/p.endsPerCm
 if(!Number.isSafeInteger(total)||!Number.isFinite(width)) throw Error('This warp is too large. Reduce the length or number of ends.')
 const byYarn=new Map()
 for(const row of p.stripes){
   const lot=byYarn.get(row.yarn) || {...cones.get(row.yarn),ends:0}
   lot.ends+=p.repeat*row.ends
   lot.need=lot.ends*lengthCm
   lot.left=lot.cm-lot.need
   byYarn.set(row.yarn,lot)
 }
 const stock=[...byYarn.values()]
 return {lengthCm,perSet,ends,total,width,stock,short:stock.filter(lot=>lot.left<0).length}
}
export function readPlan(value,cones) {
 if(value?.schema!=='reed-warp/1')throw Error('Choose a reed-warp/1 JSON file.')
 if(typeof value.name!=='string'||!value.name.trim())throw Error('This plan needs a name.')
 const plan={schema:value.schema,name:value.name}
 for(const key of [...Object.keys(fields),'repeat']){
   const message=error(key,value[key])
   if(message)throw Error(message)
   plan[key]=value[key]
 }
 if(!Array.isArray(value.stripes)||!value.stripes.length)throw Error('Include at least one stripe.')
 plan.stripes=value.stripes.map((row,i)=>{
   if(!cones.has(row?.yarn))throw Error('Stripe '+(i+1)+' has an unknown yarn code'+(typeof row?.yarn==='string'?' “'+row.yarn+'”':'')+'.')
   const message=error('ends.'+i,row.ends)
   if(message)throw Error(message)
   return {yarn:row.yarn,ends:row.ends}
 })
 calculate(plan,cones)
 return plan
}
export const metres = cm => (cm<0?'-':'')+Math.trunc(Math.abs(cm)/100)+'.'+String(Math.abs(cm)%100).padStart(2,'0')
export const widthCm = n => n < 0.001 ? String(n) : String(+n.toFixed(3))
