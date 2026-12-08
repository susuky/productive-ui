export async function run(){
const {S,E,fs,path,download,shot}=globalThis;
const a=S.pages.atlas,k=S.pages.kanso;
const settled=[];
for(const exercise of ['Barbell Squat','Romanian Deadlift','Dumbbell Rear Lunge','Dumbbell Standing Calf Raise']){
 const region=a.getByRole('region',{name:exercise+' sets',exact:true});
 settled.push({exercise,weights:await region.getByRole('textbox',{name:/^Set .*kg$/}).evaluateAll(es=>es.map(e=>e.value)),reps:await region.getByRole('spinbutton',{name:/^Set .* Reps$/}).evaluateAll(es=>es.map(e=>e.value)),rpe:await region.getByRole('combobox',{name:/^Set .* RPE$/}).evaluateAll(es=>es.map(e=>e.value))});
}
fs.writeFileSync(E+'/fresh-final-settled-sets.json',JSON.stringify(settled,null,2));
for(const [width,height] of [[1440,900],[390,844],[320,740]]){
 for(const app of ['atlas','kanso']){
  const p=S.pages[app];await p.setViewportSize({width,height});
  await p.getByRole(app==='atlas'?'heading':'textbox',{name:app==='atlas'?'Lower B — controlled return after the move':'筆記標題',exact:true}).scrollIntoViewIfNeeded();
  await shot(app,app+'-48-fresh-new-reopened-'+width);
 }
}
await a.setViewportSize({width:1440,height:900});await k.setViewportSize({width:1440,height:900});
await a.getByRole('link',{name:'Data and settings',exact:true}).click();
S.atlasFreshBackup=await download('atlas',a.getByRole('button',{name:'Create backup',exact:true}),'atlas-fresh-completed-work.atlas');
const atlasStatus=await a.getByRole('status').allTextContents();
await k.getByRole('button',{name:'設定',exact:true}).click();
S.kansoFreshBackup=await download('kanso',k.getByRole('button',{name:'匯出工作空間',exact:true}),'kanso-fresh-completed-work.zip');
const all=fs.readFileSync(E+'/operations.jsonl','utf8').trim().split('\n').map(JSON.parse);
return {settled,backups:[S.atlasFreshBackup,S.kansoFreshBackup],atlasStatus,failures:all.filter(x=>x.kind==='operation-failure').map(x=>({id:x.id,error:x.error.split('\n')[0]})),pageerrors:all.filter(x=>x.kind==='pageerror')};
}
