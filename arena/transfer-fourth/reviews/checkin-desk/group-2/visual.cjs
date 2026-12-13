const {run,out,aliases,sizes,wait,fs}=require('./base.cjs'),{bind,note1}=require('./ui.cjs')
const root=process.argv[2]||'visual'
async function edit(u,stem,active=true){
 if(u.mobile)await u.openGuest('C111')
 await u.snap(stem+'-before',90)
 await u.act(u.box,'已報到','Space')
 await u.enter(u.notes,note1,'備註 C111')
 await u.act(u.save,'儲存')
 await u.snap(stem,active?3000:490)
}
if(require.main===module)run(async open=>{
 let desktops=[]
 for(const a of aliases)for(const [i,size] of sizes.entries()){
  const dir=root+'/'+a+'/'+size.join('x'),u=bind(await open(a,i),dir)
  try{
    await u.snap('initial',130)
    await u.imp()
    await edit(u,'active')
    console.log(dir,'ok')
    if(!i)desktops.push(u)
  }catch(e){await u.err(e)}
  finally{if(i)await u.ctx.close()}
 }
 if(process.argv.includes('--continue')){
  console.log('Ready for visual-first')
  for(let limit=0;limit<1000;limit++){
   if(fs.existsSync('visual-first.json')&&fs.existsSync('continue.cjs')){await require('./continue.cjs')(desktops,open);return}
   await wait(1000)
  }
  console.log('Continuation timed out')
 }
})
module.exports=edit
