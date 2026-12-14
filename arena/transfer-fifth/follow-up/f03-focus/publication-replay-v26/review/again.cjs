const {run}=require('./kit2.cjs')
const jobs={}
for(const mod of ['Control','Meta']){
 jobs['欄位'+mod]=async t=>{
 let {goto,by,field,snap,act,key,type,shot,check,history,save,log}=t
 await goto();await by('reef')
 let id='reef',cl=''
 for(const [name,txt,end] of [['elem_id','crag','Enter'],['elem_id','reeflet','Enter'],['elem_class','salt','Tab'],['elem_class','churn','Enter'],['elem_id','moss','Tab'],['elem_class','shore','Enter']]){
  let prev=name==='elem_id'?id:cl
  await act('#'+name+' input');await key(mod+'+a');await type(txt);await key(end)
  let a=await snap(name+'-'+txt,{mod,txt,prev,end})
  let r=Object.entries(a.shapes).find(([k,v])=>v.width==='43')||[]
  const firstInput=log.events.findLastIndex(e=>e[2]==='keydown'&&e[6]==='a'&&(e[13]||e[14]))
  let pre=log.events.slice(firstInput).find(e=>e[2]==='beforeinput')
  check(txt+'前全選',pre&&pre[9]===0&&pre[10]===prev.length,pre,[0,prev.length])
  check(txt+'提交',name==='elem_id'?r[0]===txt:r[1]?.class===txt,r[0]+'/'+r[1]?.class,txt)
  id=r[0];cl=r[1]?.class||''
 }
 await shot('rapid')
 const [u,r]=await history('最後一次輸入')
 await by(id);await field('elem_id','kite');let dup=await snap('重複 ID')
 check('重複 ID',dup.shapes[id]?.width==='43'&&dup.shapes.kite?.d,dup.inputs.elem_id,id)
 await field('selected_x','27.25','Tab');await snap('屬性 Tab');await by('kite');await key('ArrowRight');await snap('切換與右移')
 await by(id);await field('selected_y','18.75','Enter');await snap('再輸入')
 const file=await save('attributes');await goto(file,id);await snap('重開');await by(id);await key('ArrowUp');await snap('續編');await save('moved','save')
 }
 for(let action of ['save','as'])jobs['文字'+mod+'-'+action]=async t=>{
  let {goto,act,hit,key,type,save,snap,step,shot,check,history}=t
  await goto();await act('#tool_text');await hit('drift',2,.23);await key('End');await type('A');await snap('新增 A')
  await save('first',action,()=>key(mod+'+z'));let s=await snap('儲存立即復原')
  check('立即復原',s.shapes.drift.txt==='seed deed'&&s.h[0]===1,s.shapes.drift.txt,'seed deed')
  await key(mod+'+y');await type('B');s=await snap('重做立即 B')
  check('立即重做與輸入',s.shapes.drift.txt==='seed deedAB',s.shapes.drift.txt,'seed deedAB')
  await save('second',action,async()=>{await key(mod+'+z');await key(mod+'+Shift+z');await type('C')})
  s=await snap('儲存、復原、Shift 重做立即 C');await shot('C')
  check('Shift 重做與輸入',s.shapes.drift.txt==='seed deedABC',s.shapes.drift.txt,'seed deedABC')
  await key(mod+'+z');await snap('退一步')
  await save('third',action,async()=>{await key(mod+'+y');await type('D')});s=await snap('儲存立即重做、D')
  check('存後直接 Y',s.shapes.drift.txt==='seed deedABCD',s.shapes.drift.txt,'seed deedABCD')
  await key(mod+'+z')
  await save('fourth',action,async()=>{await key(mod+'+Shift+z');await type('E')});s=await snap('儲存立即 Shift 重做、E')
  check('存後直接 Shift',s.shapes.drift.txt==='seed deedABCDE',s.shapes.drift.txt,'seed deedABCDE')
  const file=await save('end');await goto(file,'drift');await act('#tool_text');await hit('drift',1,.31);await key('End');await type('F');await snap('重開續編 F');await save('continued','save')
 }
}
run('again',Object.fromEntries(Object.entries(jobs).filter(([n])=>['文字Control-save','文字Meta-as'].includes(n))),[[1440,900]])