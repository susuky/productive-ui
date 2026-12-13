const {write,entries,sizes,run,recipes}=require('./browser.cjs')
const action=process.argv[2]||'import'
run(async open=>{
 for(const {alias} of entries)for(const size of [sizes[0],sizes[4]]){
  const s=await open(alias,size),prefix='discovery/'+s.stem+'-'+action
  try{
   await s.choose(/^匯入食譜/,recipes)
   if(action==='add'){
    await s.press({V33:s.mobile?/^加入備餐 ·/:/^加入備餐 香菇雞肉/,V06:/^香菇雞肉/,V10:/^加入「香菇雞肉/,V22:/^加入香菇雞肉/}[alias])
    if(s.mobile&&alias==='V33'){
      write(prefix+'-selected.txt',await s.snapshot())
      await s.press(/^選菜/)
    }
   }
  }catch(err){write(prefix+'-error.txt',String(err));console.log(err.message)}
  const snap=await s.snapshot()
  write(prefix+'.txt',snap)
  console.log(s.stem,snap.slice(0,1800))
  await s.context.close()
 }
}).catch(err=>{console.error(err);process.exitCode=1})
