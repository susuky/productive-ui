const {run,aliases,sizes,delay,path,base,out,write,fs,read}=require('./runner.cjs')
const {controls}=require('./ui.cjs')
run(async ({fresh})=>{
for (const a of aliases) for (const size of sizes) {
 const dir=path.join(out,'visual',a,size.join('x'))
 if(process.env.ONLY&&!process.env.ONLY.split(',').includes(a+'-'+size[0]))continue
 fs.mkdirSync(dir,{recursive:true})
 let log=[],errors=[],s,step=1
 let session=async()=>controls(a,await fresh(a,size,errors,log),dir)
 try{
  s=await session()
  if(!(await s.p.locator('body').innerText()).includes('Morning market'))await s.open(path.join(base,'original/session.json'))
  await s.shot('step-1',1500);step++
  if(a==='W30'&&s.phone)await s.selectList('R03');else await s.selectWave('R03')
  await s.shot('step-2',460);step++
  await s.edit();await s.type('#start',9401);await s.type('#end',10670)
  await s.shot('step-3');step++
  await s.save();let file=await s.download('session')
  await s.c.close();s=await session();await s.open(file,4200);await s.shot('step-4');step++
  await s.selectList('R03');await s.edit();await s.type('#end',10725);await s.save()
  await s.shot('step-5',3300)
  console.log(a,size[0],read(file).regions?.find(r=>r.id==='R03')?.startMs,log.at(-1).visibleText.split('\n').filter(x=>/10[. ]?725/.test(x)).join(' / '),errors)
 }catch(e){let error=e.message;log.push({step,error});console.log(a,size[0],step,error.slice(0,350));await s?.shot('blocked-'+step).catch(()=>{})}
 finally{await s?.c.close();write(path.join(dir,'record.json'),{a,size,log,errors})}
}
}).catch(e=>{console.error(e);process.exitCode=1})