export const fields = {
  repeat: ['Repeats', '', 1],
  endsPerCm: ['Sett', 'ends/cm'],
  pieces: ['Pieces', '', 1],
  clothCm: ['Cloth per piece', 'cm'],
  gapCm: ['Between pieces', 'cm', 0],
  takeUpPct: ['Take-up', '%', 0],
  loomCm: ['Loom waste', 'cm', 0]
};

export function numeric(key,value) {
  if (!Number.isFinite(value)) return 'Enter a number.';
  if (key === 'ends' || fields[key][2] === 1) {
    if (!Number.isSafeInteger(value) || value < 1) return 'Enter a positive whole number.';
  } else if (fields[key][2] === 0) {
    if (value < 0) return 'Use zero or more.';
  } else if (value <= 0) return 'Enter a number above zero.';
}

export function readPlan(raw, cones) {
  let v;
  try { v = JSON.parse(raw.trim()); }
  catch { throw Error('Invalid JSON. Check the file or pasted text.'); }
  if (v?.schema !== 'reed-warp/1') throw Error('Expected a reed-warp/1 plan.');
  if (typeof v.name !== 'string' || !v.name.trim()) throw Error('Give the plan a name.');
  const plan = {schema: v.schema, name: v.name};
  for (const key in fields) {
    const error = numeric(key,v[key]);
    if (error) throw Error(fields[key][0]+' ('+key+'). '+error);
    plan[key] = v[key];
  }
  if (!Array.isArray(v.stripes) || !v.stripes.length) throw Error('Include at least one stripe.');
  plan.stripes = v.stripes.map((s,i) => {
    if (!cones.has(s?.yarn)) throw Error('Stripe '+(i+1)+' has an unknown yarn code '+String(s?.yarn)+'. Choose a studio cone.');
    if (numeric('ends',s.ends)) throw Error('Stripe '+(i+1)+' needs a positive whole number of ends.');
    return {yarn:s.yarn,ends:s.ends};
  });
  measure(plan,cones);
  return plan;
}

// Keep decimal centimetres exact until the single upward rounding of each end.
function fraction(value) {
  const [base, e='0'] = String(value).split('e');
  const [a,b=''] = base.split('.');
  const places = b.length - Number(e);
  return [BigInt(a+b)*10n**BigInt(Math.max(0,-places)), 10n**BigInt(Math.max(0,places))];
}
function endLength(p) {
  const [c,C] = fraction(p.clothCm), [t,T] = fraction(p.takeUpPct);
  const [g,G] = fraction(p.gapCm), [l,L] = fraction(p.loomCm);
  const n = BigInt(p.pieces);
  const den = 100n*C*T*G*L;
  const num = c*n*(100n*T+t)*G*L + (g*(n-1n)*L+l*G)*100n*C*T;
  return Number((num+den-1n)/den);
}

export function measure(p,cones) {
  const perEnd=endLength(p), use=new Map();
  let cycle=0;
  for (const {ends,yarn} of p.stripes) {
    cycle += ends;
    use.set(yarn,(use.get(yarn)||0)+ends*p.repeat);
  }
  const count=cycle*p.repeat, total=count*perEnd, width=count/p.endsPerCm;
  if (!Number.isSafeInteger(total) || !Number.isFinite(width)) throw Error('Warp too large. Reduce the length, count or repeats.');
  const stock=Array.from(cones.values(), cone=>{
    const ends=use.get(cone.yarn)||0, cm=ends*perEnd, left=cone.cm-cm;
    return {...cone,ends,need:cm,left};
  }).sort((a,b)=>Number(!a.ends)-Number(!b.ends));
  return {perEnd,cycle,count,total,width,stock,short:stock.filter(y=>y.left<0)};
}

export async function records() {
  const get=async path=>(await fetch('./data/'+path)).text();
  const [csv,start,other]=await Promise.all(['cones.csv','breakwater.json','dusk.json'].map(get));
  const cones=new Map(csv.trim().split(/\r?\n/).slice(1).map(line=>{
    const [yarn,shade,hex,metres]=line.split(',');
    return [yarn,{yarn,shade,hex,cm:Math.round(100*Number(metres))}];
  }));
  return {cones, examples:[readPlan(start,cones),readPlan(other,cones)]};
}
export const metres=cm=>(cm/100).toFixed(2);
export const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:4});
