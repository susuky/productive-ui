export const cones = new Map();
export const fields=[
 ['endsPerCm','Sett','ends/cm','positive'],
 ['repeat','Repeats','','count'],
 ['clothCm','Cloth per piece','cm','positive'],
 ['pieces','Pieces','','count'],
 ['takeUpPct','Take-up','%','allowZero'],
 ['gapCm','Gap between pieces','cm','allowZero'],
 ['loomCm','Loom waste','cm','allowZero']
];
export function check(value,type) {
  if(type==='count') return Number.isSafeInteger(value) && value>0;
  return Number.isFinite(value) && (type==='positive'?value>0:value>=0);
}
export function parseNumber(raw,type='count') {
  if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw.trim())) return NaN;
  const n=Number(raw);
  return check(n,type)?n:NaN;
}
export function loadCones(csv) {
  for(const row of csv.trim().split(/\r?\n/).slice(1)){
    const [code,shade,hex,metres]=row.split(',');
    cones.set(code,{code,shade,hex,cm:Math.round(Number(metres)*100)});
  }
}

// Work in decimal units, rounding once, after all allowances have been added.
function decimal(n){
  const [base,exp=0]=String(n).split('e');
  const [integer,frac='']=base.split('.');
  const places=frac.length-Number(exp);
  return [BigInt(integer+frac)*10n**BigInt(Math.max(0,-places)),10n**BigInt(Math.max(0,places))];
}
function lengthCm(p) {
  const [c,C]=decimal(p.clothCm),[t,T]=decimal(p.takeUpPct),
        [g,G]=decimal(p.gapCm),[l,L]=decimal(p.loomCm),count=BigInt(p.pieces);
  const denominator=C*T*100n*G*L;
  const numerator=c*count*(100n*T+t)*G*L+(g*(count-1n)*L+l*G)*C*T*100n;
  return Number((numerator+denominator-1n)/denominator);
}
export function measure(p){
  let unit=0;
  const per=lengthCm(p),items=new Map();
  const positions=p.stripes.map(({yarn,ends})=>{
    const start=unit;
    unit+=ends;
    if(!items.has(yarn)) items.set(yarn,{...cones.get(yarn),ends:0});
    items.get(yarn).ends+=ends*p.repeat;
    return start;
  });
  const ends=unit*p.repeat, width=ends/p.endsPerCm, total=ends*per;
  if(!Number.isSafeInteger(total) || !Number.isFinite(width)) throw Error('Reduce the plan size to keep measurements precise.');
  const used=[...items.values()];
  for(const s of used){
    s.pull=s.ends*per;
    s.balance=s.cm-s.pull;
  }
  return {positions,unit,ends,width,per,total,used,short:used.filter(s=>s.balance<0)};
}
export function readCard(input){
  if(!input || input.schema!=='reed-warp/1')throw Error('Choose a reed-warp/1 JSON plan.');
  if(typeof input.name!=='string' || !input.name.trim())throw Error('A plan name is required.');
  const p={schema:input.schema,name:input.name};
  for(const [key,label,,type] of fields){
    if(!check(input[key],type))throw Error(label+' must be '+(type==='count'?'a positive whole number.':type==='positive'?'greater than zero.':'zero or more.'));
    p[key]=input[key];
  }
  if(!Array.isArray(input.stripes)||!input.stripes.length) throw Error('Include at least one stripe.');
  p.stripes=input.stripes.map((s,i)=>{
    if(!cones.has(s?.yarn))throw Error('Unknown yarn in stripe '+(i+1)+' ('+String(s?.yarn ?? 'missing')+').');
    if(!check(s.ends,'count'))throw Error('Stripe '+(i+1)+' needs a positive whole number of ends.');
    return {yarn:s.yarn,ends:s.ends};
  });
  measure(p);
  return p;
}
export const cmToM=cm=>(cm<0?'-':'')+Math.floor(Math.abs(cm)/100)+'.'+String(Math.abs(cm)%100).padStart(2,'0');
export const widthText=n=> n<0.01 ? Number(n.toPrecision(3)).toString() : String(Number(n.toFixed(3)));
