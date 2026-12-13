const {aliases,screens,run,fs,path,read,write,sample,delay}=require('./common.cjs')
const {drive}=require('./drive.cjs')
const {open,change,notes,check,row,search,undo,note,revised}=require('./steps.cjs')
const {initial,out,reverse,menu,status,query,select,report}=require('./work.cjs')
const begin=process.argv[2]||'core'
const which=process.argv.slice(3)
const targets=which.length?aliases.filter(a=>which.includes(a)):aliases
async function record(u,label,shot=true){
  if(shot)await u.shot(label)
  const all=await u.btn(/^開啟 .*C1\d\d/).all()
  const rows=[]
  for(const l of all){
    const text=(await l.innerText()).trim()
    const ticket=text.match(/C1\d\d/)?.[0]||''
    rows.push({ticket,text,box:await l.boundingBox()})
  }
  const current=await u.has(notes(u))?{checkedIn:await check(u).isChecked(),notes:await notes(u).inputValue()}:null
  const searchValue=await u.has(search(u))?await search(u).inputValue():null
  write(u.dir+'/'+label+'.ui.json',{rows,current,searchValue,view:await u.state()})
  u.log('inspect',{label,current,searchValue,tickets:rows.map(r=>r.ticket)})
}
async function upgrade(env,a){
 const options={storageState:{cookies:[],origins:[{origin:env.base,localStorage:[{name:'checkin-desk/v1',value:fs.readFileSync(sample,'utf-8')}]}]}}
 const u=drive(await env.fresh(a,screens[0],begin+'/upgrade',options))
 try{
  await record(u,'01-existing')
  await out(u,'01-existing')
  console.log(a,'1')
 }catch(e){await report(u,'upgrade',e)}finally{await u.ctx.close()}
}
async function desk(env,a){
 const u=drive(await env.fresh(a,screens[0],begin+'/desktop'))
 try{
  await initial(u,sample,'02-received-first')
  await out(u,'02-work')
  await reverse(u,'03-undo')
  await out(u,'03-undo')
  await menu(u)
  await u.file(u.btn(/^匯入活動/))
  await u.shot('03-confirm')
  await u.act(u.btn(/^(匯入並取代|取代目前活動|開啟活動)$/))
  await u.shot('03-received-first')
  await out(u,'03-reset')
  console.log(a,'2-3')
  await status(u,1)
  await record(u,'04-five')
  await out(u,'04-five','csv')
  await query(u,'Jordan')
  await record(u,'04-Jordan')
  await query(u,'hARboR')
  await record(u,'04-hARboR')
  await select(u,'場次',0)
  await status(u,0)
  await query(u,'Jordan')
  await record(u,'04-both')
  await out(u,'04-both')
  await query(u,'李佳怡')
  await record(u,'05-both')
  await open(u,'C111')
  await record(u,'05-selected')
  await out(u,'05-selected')
  console.log(a,'4-5')
  await select(u,'場次',2)
  await query(u,'')
  await open(u,'C111')
  await record(u,'06-before')
  await change(u,note)
  await record(u,'06-active')
  await out(u,'06-active')
  await reverse(u,'06-undo')
  await record(u,'06-undo',false)
  await out(u,'06-undo')
  await open(u,'C111')
  await change(u,note)
  await record(u,'06-again')
  await out(u,'06-again')
  console.log(a,'6')
  await query(u,'C109','07-search')
  await open(u,'C109')
  await change(u,'已領證件')
  await record(u,'07-saved')
  await out(u,'07-saved')
  await reverse(u,'07-undo')
  await record(u,'07-undo',false)
  await out(u,'07-undo')
  await query(u,'')
  await status(u,2)
  await record(u,'08-present')
  await out(u,'08-present','csv')
  await out(u,'08-complete')
  await status(u,0)
  await open(u,'C111')
  await record(u,'09-selected')
  await u.p.reload()
  await u.settle()
  await record(u,'09-reload')
  const handoff=await out(u,'09-handoff')
  console.log(a,'7-9')
  return handoff
 }catch(e){await report(u,'desktop',e)}finally{await u.ctx.close()}
}
async function orig9(env,a,file){
 const u=drive(await env.fresh('original',screens[0],begin+'/original/'+a))
 try{
  await initial(u,file)
  await record(u,'09-original')
  await out(u,'09-original')
  await out(u,'09-original-list','csv')
  await query(u,'C109','09-find')
  await open(u,'C109')
  await change(u,'已領證件')
  await u.shot('09-original-next')
  await out(u,'09-original-next')
  await reverse(u,'09-original-undo')
  await out(u,'09-original-undo')
  console.log(a,'9 original')
 }catch(e){await report(u,'original',e)}finally{await u.ctx.close()}
}
async function phone(env,a,size,handoff){
 const u=drive(await env.fresh(a,size,begin+'/phone'))
 try{
  await initial(u,handoff)
  const target=await u.observe(row(u,'C111'))
  u.log('received-selection',{target})
  await open(u,'C111')
  await record(u,'10-editor')
  await change(u,revised)
  await u.shot('10-revised')
  await out(u,'10-revised')
  await query(u,'C114','11-query')
  await open(u,'C114')
  await record(u,'11-editor')
  await change(u,'補發票卡')
  await u.shot('11-saved')
  await out(u,'11-saved')
  await reverse(u,'11-undo')
  const phoneFile=await out(u,'11-return')
  console.log(a,size,'10-11')
  return phoneFile
 }catch(e){await report(u,'phone',e)}finally{await u.ctx.close()}
}
async function back(env,a,size,file,target){
 const u=drive(await env.fresh(target,screens[0],begin+'/back/'+a+'/'+size.join('x')))
 try{
  await initial(u,file)
  await record(u,'12-desk',false)
  await out(u,'12-received')
  await out(u,'12-visible','csv')
  await open(u,'C114')
  await change(u,'補發票卡')
  await record(u,'12-next')
  await out(u,'12-next')
  console.log(a,size,'12',target)
 }catch(e){await report(u,'back',e)}finally{await u.ctx.close()}
}
run(async env=>{
 if(!fs.existsSync('first-judgments.json'))throw Error('first judgments')
 for(const a of targets){
  await upgrade(env,a)
  const handoff=await desk(env,a)
  if(!handoff)continue
  await orig9(env,a,handoff)
  const results=await Promise.all(screens.slice(1).map(s=>phone(env,a,s,handoff)))
  for(const target of [a,'original']){
   await Promise.all(results.map((f,i)=>f?back(env,a,screens[i+1],f,target):undefined))
  }
 }
}).catch(e=>{console.error(e);process.exitCode=1})
