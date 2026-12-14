// Multiply exact decimal inputs before the single rounding step per end.
export const fields = [
 ['endsPerCm','Sett','ends/cm'],
 ['clothCm','Cloth per piece','cm'],
 ['pieces','Pieces',''],
 ['gapCm','Gap between pieces','cm'],
 ['loomCm','Loom waste','cm'],
 ['takeUpPct','Take-up','%']
]
export const integer = key => key === 'repeat' || key === 'pieces' || key.startsWith('stripe')
export function reason(key,value) {
 const raw=String(value).trim(), n=Number(raw)
 if (!raw) return 'Enter a value.'
 if (!/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) || !Number.isFinite(n)) return integer(key)?'Use a positive whole number.':'Enter a non-negative number.'
 if (integer(key) && (!Number.isSafeInteger(n) || n<1)) return 'Use a positive whole number.'
 if (['clothCm','endsPerCm'].includes(key) && n<=0) return 'Enter a number greater than 0.'
 return ''
}
export function readCard(data,cones) {
 if(data?.schema!=='reed-warp/1') throw Error('Choose a reed-warp/1 JSON card.')
 if(typeof data.name!=='string'||!data.name.trim()) throw Error('The plan needs a name.')
 const card={schema:data.schema,name:data.name}
 for(const [key,label] of [...fields,['repeat','Repeats']]){
   if(typeof data[key]!=='number'||reason(key,data[key])) throw Error(label+' ('+key+') must be '+(integer(key)?'a positive whole number.': ['endsPerCm','clothCm'].includes(key)?'greater than 0.':'a non-negative number.'))
   card[key]=data[key]
 }
 if(!Array.isArray(data.stripes)||!data.stripes.length) throw Error('Add at least one stripe to the file.')
 card.stripes=data.stripes.map((s,i)=>{
   if(!cones.has(s?.yarn))throw Error('Stripe '+(i+1)+' has unknown yarn '+(s?.yarn??'code')+'. Check the cone code.')
   if(typeof s.ends!=='number'||reason('stripe',s.ends)) throw Error('Stripe '+(i+1)+' needs a positive whole number of ends.')
   return {yarn:s.yarn,ends:s.ends}
 })
 measure(card,cones)
 return card
}
function fraction(n) {
 const [value,e=0]=String(n).split('e')
 const dp=(value.split('.')[1]?.length||0)-Number(e)
 return [BigInt(value.replace('.',''))*10n**BigInt(Math.max(0,-dp)),10n**BigInt(Math.max(dp,0))]
}
export function lengthCm(p) {
 const [c,C]=fraction(p.clothCm), [u,U]=fraction(p.takeUpPct), [g,G]=fraction(p.gapCm), [l,L]=fraction(p.loomCm), count=BigInt(p.pieces)
 const div=C*100n*U*G*L
 const total=c*count*(100n*U+u)*G*L + (g*(count-1n)*L+l*G)*C*100n*U
 return Number((total+div-1n)/div)
}
export function measure(p,cones){
 const unit=p.stripes.reduce((sum,s)=>sum+s.ends,0)
 const ends=unit*p.repeat, cm=lengthCm(p), total=cm*ends, width=ends/p.endsPerCm
 if(!Number.isSafeInteger(total)||!Number.isFinite(width))throw Error('Warp too large to measure precisely. Reduce the dimensions.')
 const lots=new Map()
 for(const s of p.stripes){
   if(!lots.has(s.yarn))lots.set(s.yarn,{...cones.get(s.yarn),ends:0})
   lots.get(s.yarn).ends+=s.ends*p.repeat
 }
 const yarns=[...lots.values()]
 for(const y of yarns){y.pull=y.ends*cm; y.left=y.stock-y.pull}
 return {unit,ends,cm,width,total,yarns,short:yarns.filter(y=>y.left<0)}
}
export const meters=cm=>(cm/100).toFixed(2)
export const fmt=x=>Number(x.toFixed(3))===0&&x>0?String(+x.toPrecision(3)):String(+x.toFixed(3))
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
