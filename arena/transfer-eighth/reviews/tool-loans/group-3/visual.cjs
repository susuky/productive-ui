const {fs,path,out,base,sample,sizes,aliases,now,write,run,change,open,ui,info}=require('./ui.cjs')
const {controls}=require('./controls.cjs')
async function perform(a,i){
 const [w,h]=sizes[i],dir=path.join(out,'visual',a,w+'x'+h),log=[]
 fs.mkdirSync(dir,{recursive:true})
 let s=await open(a,i),u=await controls(s,dir,log),api=require('./'+a+'.cjs')(u),n=1
 const obs={alias:a,started:now(),configuredViewport:{width:w,height:h},...await info(s.p),steps:[]},save=()=>write(path.join(dir,'observed.json'),obs)
 async function shot(){
  const settle=n===2?700:6200
  await u.wait(settle)
  const screenshot='step-'+n+'.png',v=await info(s.p)
  await s.p.screenshot({path:path.join(dir,screenshot)})
  const visible=await s.p.evaluate(()=>Array.from(document.querySelectorAll('body *')).filter(e=>e.getClientRects().length&&e.getBoundingClientRect().top<innerHeight&&e.getBoundingClientRect().bottom>0&&e.childElementCount===0).map(e=>e.value||e.innerText).filter(Boolean).join(' ').slice(0,600))
  obs.steps.push({step:n,status:'observed',actions:log.splice(0),settleMs:settle,screenshot,at:now(),...v,visible})
  console.log(a,w,n,visible.slice(0,116))
  save();n++
 }
 try{
  log.push('fresh context; open /index.html');await api.load(sample);await shot()
  await api.begin();await api.person('M-001');await api.tool('T-002');await api.tool('T-003');await api.review();await api.dates('2026-12-21','Bench repair');await shot()
  await api.commit();await api.ret('T-002');await api.find('M-001');await shot()
  const file=await api.save('handoff');obs.sourceErrors=s.errors;obs.externalRequests=s.outside;await s.ctx.close()
  s=await open(a,i);u=await controls(s,dir,log);api=require('./'+a+'.cjs')(u);log.push('clean receiver /index.html');await api.load(file);await api.ret('T-003');await shot()
 }catch(e){
  const screenshot='first-blocked.png',reason=e.message
  console.log(a,w,'step',n,reason.slice(0,360))
  await s.p.screenshot({path:path.join(dir,screenshot)}).catch(()=>{})
  obs.steps.push({step:n,status:'blocked',actions:log.splice(0),screenshot,reason,at:now()})
  await ui(s.p,430)
  while(++n<=4)obs.steps.push({step:n,status:'unobserved',actions:[],screenshot:null,reason:'Earlier step blocked.'})
 }finally{
  obs.errors=s.errors;obs.externalRequests=[...obs.externalRequests||[],...s.outside];obs.finished=now();save();await s.ctx.close()
 }
}
run(async()=>{for(const a of process.argv.slice(2))await Promise.all(sizes.map((v,i)=>perform(a,i)))})
