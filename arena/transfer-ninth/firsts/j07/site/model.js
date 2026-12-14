export const FORMAT='reed-warp/1';
export const fields={
 name:'Plan name',endsPerCm:'Sett (ends/cm)',clothCm:'Cloth per piece (cm)',pieces:'Pieces',gapCm:'Gap between pieces (cm)',loomCm:'Loom allowance (cm)',takeUpPct:'Take-up (%)',repeat:'Repeats'
};
export const whole=['repeat','pieces','ends'];
export function problem(key,value) {
 if(key==='name') return typeof value==='string' && value.trim() ? '' : 'Enter a plan name.';
 if(typeof value !== 'number' || !Number.isFinite(value))return 'Enter a number.';
 if(whole.includes(key))return Number.isSafeInteger(value)&&value>0?'':'Enter a whole number of 1 or more.';
 if(['gapCm','takeUpPct','loomCm'].includes(key))return value<0?'Enter zero or more.':'';
 return value<=0?'Enter a number above zero.':'';
}
export function normalise(raw,palette) {
 if(!raw || raw.schema!==FORMAT)throw Error('Choose a reed-warp/1 JSON file.');
 const plan={schema:FORMAT};
 for(const [key,label] of Object.entries(fields)) {
  let message=problem(key,raw[key]);
  if(message)throw Error(label+' — '+message);
  plan[key]=raw[key];
 }
 if(!Array.isArray(raw.stripes)||!raw.stripes.length)throw Error('Include at least one stripe.');
 plan.stripes=raw.stripes.map((s,i)=>{
  const who='Stripe '+(i+1)+' — ';
  if(!s || typeof s.yarn!=='string'||!Object.hasOwn(palette,s.yarn))throw Error(who+'choose a yarn code from the studio cones.');
  const invalid=problem('ends',s.ends);
  if(invalid)throw Error(who+invalid);
  return {yarn:s.yarn,ends:s.ends};
 });
 measure(plan,palette);return plan;
}
// Keep decimal measurements exact through the single ceiling step.
function decimal(n) {
 const [number,exp=0]=String(n).split('e');
 const [whole,fraction='']=number.split('.');
 const scale=fraction.length-Number(exp);
 return [BigInt(whole+fraction)*10n**BigInt(Math.max(0,-scale)),10n**BigInt(Math.max(0,scale))];
}
export function lengthCm(plan) {
 const [c,C]=decimal(plan.clothCm),[t,T]=decimal(plan.takeUpPct),[g,G]=decimal(plan.gapCm),[l,L]=decimal(plan.loomCm),p=BigInt(plan.pieces);
 const scale=100n*C*T*G*L;
 const sum=c*p*(100n*T+t)*G*L+g*(p-1n)*100n*C*T*L+l*100n*C*T*G;
 return Number((sum+scale-1n)/scale);
}
export function measure(plan,palette){
 const one=plan.stripes.reduce((sum,s)=>sum+s.ends,0);
 const total=one*plan.repeat, length=lengthCm(plan), width=total/plan.endsPerCm;
 const pull=total*length;
 if(!Number.isSafeInteger(pull)||!Number.isFinite(width)||width<=0)throw Error('These measurements are too large. Reduce the count or length.');
 const lots=new Map();
 for(const s of plan.stripes)lots.set(s.yarn,(lots.get(s.yarn)||0)+s.ends*plan.repeat);
 const stock=[...lots].map(([yarn,ends])=>{
  const cm=ends*length, available=palette[yarn].cm;
  return {yarn,ends,cm,available,left:available-cm};
 });
 return {one,total,length,width,pull,stock,short:stock.filter(y=>y.left<0).length};
}
export function metres(cm){return (Math.abs(cm)/100).toFixed(2)}
export function widthCm(value){return value<0.01?String(+value.toPrecision(3)):String(+value.toFixed(2))}
export async function originals() {
 const files=await Promise.all(['cones.csv','breakwater.json','dusk.json'].map(f=>fetch('./data/'+f)));
 const palette=Object.create(null);
 for(const line of (await files[0].text()).trim().split(/\r?\n/).slice(1)){
  const [yarn,shade,hex,m]=line.split(',');
  palette[yarn]={yarn,shade,hex,cm:Math.round(Number(m)*100)};
 }
 return {palette,plans:await Promise.all(files.slice(1).map(f=>f.json()))};
}
