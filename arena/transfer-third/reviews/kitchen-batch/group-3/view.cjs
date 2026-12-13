const {write,entries,sizes,run}=require('./browser.cjs')
run(async open=>{
 for(const {alias} of entries)for(const size of [sizes[0],sizes[4]]){
  const s=await open(alias,size)
  const snap=await s.snapshot()
  write('discovery/'+s.stem+'-start.txt',snap)
  console.log(s.stem,snap)
  await s.context.close()
 }
}).catch(err=>{console.error(err);process.exitCode=1})
