const {aliases,sizes,run,write,edit}=require('./runner.cjs')
const ui=require('./ui.cjs')
run(async open=>{for(const a of aliases)for(const s of sizes){
 const x=await open(a,s),u=ui(x),base="visual/"+x.label
 try{
  await x.snap(base+'-empty-context')
  await u.receive();await x.snap(base+'-initial')
  if(!await u.role('heading','3F 交誼廳').count())throw Error('import did not select 3F 交誼廳')
  await u.change('待修',edit);await x.snap(base+'-active')
  if(!await u.role('radio','待修').isChecked()||await u.note.inputValue()!==edit)throw Error('saved view not active')
  console.log(x.label,'ok')
 }catch(e){await x.snap('attempts/'+x.label+'-visual');write('attempts/'+x.label+'-visual.log',e.stack);console.log(x.label,e.message);break}
 finally{write(base+'-events.json',x.events);await x.close()}
}})
