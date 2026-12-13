const {entries,run,sizes,write}=require('./browser.cjs')
const {plan,state}=require('./plan.cjs')
run(async open=>{
 for(const {alias} of entries){
  for(const size of sizes){
   if(process.argv[2]&&!process.argv.slice(2).includes(alias)&&!process.argv.slice(2).includes(alias+'-'+size.join('x')))continue
   const s=await open(alias,size),base='visual/'+s.stem
   try{
    await s.shot(base+'-initial')
    await plan(s,base)
    await s.shot(base+'-active',1300)
    await state(s,base+'-active')
    console.log(s.stem,(await s.snapshot()).split('\n').filter(r=>r.includes('spinbutton')).join(' '))
   }catch(err){
    const p='trials/'+s.stem+'-visual-'+Date.now()
    await s.shot(p)
    await state(s,p)
    write(p+'-error.txt',String(err.stack))
    console.log(p,err.message.slice(0,450))
    break
   }finally{await s.context.close()}
  }
 }
}).catch(err=>{console.error(err);process.exitCode=1})
