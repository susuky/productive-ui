const {run,aliases,sizes,out,fs}=require('./base.cjs'),{bind}=require('./ui.cjs')
const edit=require('./visual.cjs'),fixed=require('./fixed.cjs'),{all}=require('./phone.cjs')
const dir='replay/'+new Date().toISOString().replaceAll(':','-')
const selected=aliases.filter(a=>process.argv.length===2||process.argv.slice(2).includes(a))
console.log('Replay folder',dir)
run(async open=>{
 for(const a of selected)for(const [i,sz] of sizes.entries()){
  const u=bind(await open(a,i),dir+'/visual/'+a+'/'+sz.join('x'))
  try{await u.snap('initial');await u.imp();await edit(u,'active')}
  catch(e){await u.err(e)}finally{await u.ctx.close()}
 }
 for(const a of selected){
  const source=dir+'/fixed/'+a,target=dir+'/transfer/'+a
  await fixed(open,a,source)
  if(!fs.existsSync(source+'/work/downloads/09-handoff')){console.log('Handoff unavailable',a);continue}
  for(const phase of ['legacy','phone','return'])await all(open,a,source+'/work',target,[1,2,3,4],phase)
 }
})
