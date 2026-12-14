const {fs,path,out,base,sample,sizes,aliases,now,write,run,change,open,ui,info}=require('./ui.cjs')
const {controls}=require('./controls.cjs')
const due='2026-12-21',note='Bench repair, "blue"\nAprès la classe.',legacy='研習，借出\nÉté.'
const orig='original/product'
const tag=x=>'TL'+String(x).padStart(2,'0')
async function trial(a,i=0,suffix=''){
 const [width,height]=sizes[i],folder=path.join(out,'core',a,width+'x'+height+suffix)
 fs.mkdirSync(folder,{recursive:true})
 let id,s,u,api,p,part,startLog=0;const log=[]
 const rec={alias:a,configuredViewport:{width,height},started:now(),attempt:suffix||"first",checks:{}},dest=path.join(folder,'observations.json')
 if(fs.existsSync(dest))throw Error("Existing record "+dest)
 const save=()=>{if(part)part.actions=log.slice(startLog);write(dest,rec)}
 const begin=no=>{id=tag(no);startLog=log.length;part=rec.checks[id]={started:now(),actions:[],states:[],files:[],screens:[],findings:[]};save()}
 async function attach(session){
  s=session;p=s.p
  u=await controls(s,folder,log,false)
  api=require('./'+a+'.cjs')(u)
  part.viewport=await info(p)
  part.url=p.url()
 }
 async function fresh(alias=a,file=sample){
  if(s)await end()
  await attach(await open(alias,i));log.push('new context '+alias+' '+p.url())
  if(file){await api.load(file);await closeDialog()}
  save()
 }
 async function end(){if(!s)return;part.errors=s.errors;part.externalRequests=s.outside;await s.ctx.close();s=null;save()}
 async function reopen(alias=a){
  const url=p.url(),ctx=s.ctx
  await p.close();log.push('close tab '+url)
  if(alias!==s.alias)log.push('switch server root '+s.alias+' -> '+alias)
  change(alias)
  const next=await ctx.newPage();next.setDefaultTimeout(2700);next.on('pageerror',e=>s.errors.push(e.message));await next.goto(url)
  await attach({...s,p:next,alias});log.push('same context new tab '+p.url())
  part.reopen={before:url,after:p.url(),sameContext:ctx===p.context(),actual:await info(p)}
  await u.wait(200)
 }
 async function closeDialog(){
  if(await u.b(/^Close$/).isVisible())await u.hit(u.b(/^Close$/))
 }
 async function focus(){
  return p.evaluate(()=>{let e=document.activeElement,q=e.getBoundingClientRect(),v=getComputedStyle(e);return {id:e.id||e.getAttribute('aria-label')||e.innerText?.replace(/\n/g,' ').slice(0,42)||e.tagName,value:e.value,tag:e.tagName,onScreen:q.bottom>0&&q.top<innerHeight,outline:v.outline,shadow:v.boxShadow!=='none'}})
 }
 async function state(label,shot=false,kind='desk'){
  await u.wait(135)
  const dialog=p.locator('dialog[open],[role=dialog]:visible').last()
  const scope=await dialog.count()?dialog:p.locator('body')
  const snapshot=await scope.ariaSnapshot(),text=await scope.innerText(),f=await focus(),view=await info(p)
  const controls=await scope.locator('button:visible, input:visible, textarea:visible, select:visible').evaluateAll(ee=>ee.map(e=>({label:e.getAttribute('aria-label')||e.innerText?.replace(/\n/g,' ')||e.placeholder||e.id,disabled:e.disabled||e.getAttribute('aria-disabled')==='true',value:e.value||undefined,pressed:e.getAttribute('aria-pressed')||undefined})))
  const z={label,at:now(),text,controls,focus:f,...view}
  if(kind==='details')z.snapshot=snapshot
  part.states.push(z)
  if(shot){
   const screenshot=id+'-'+label+'.png'
   await p.screenshot({path:path.join(folder,screenshot)})
   z.screenshot=screenshot;part.screens.push(screenshot)
  }
  save()
  return z
 }
 async function output(tag,csv=false){
  const file=await api.save(tag,csv);part.files.push(path.basename(file));await closeDialog();save();return file
 }
 async function key(k){
  await p.keyboard.press(k);await u.wait(k.includes('Tab')?20:85)
  const f=await focus()
  log.push(k+' -> '+f.id)
  if(id==='TL04')(part.focusTrace??=[]).push({key:k,...f})
 }
 async function tabTo(x,back=false){
  const el=typeof x==='string'?u.loc(x):x
  await el.waitFor({state:'visible',timeout:1800})
  for(let count=0;count<48;count++){
   if(await el.evaluate(e=>document.activeElement===e))return
   await key(back?'Shift+Tab':'Tab')
  }
  throw Error('Keyboard focus did not reach '+String(x))
 }
 async function enter(x,back=false){await tabTo(x,back);await key('Enter')}
 async function insert(value){
  const el=await focus()
  if(!['INPUT','TEXTAREA'].includes(el.tag))throw Error('Text entry lost focus '+JSON.stringify(el))
  if(el.value)await key('Control+a')
  if(value)await p.keyboard.insertText(value);else await key('Backspace')
  log.push('keyboard text '+JSON.stringify(value)+' in '+el.id);await u.wait(100)
 }
 async function byId(v){
  await tabTo('#find')
  await insert(v)
  const b=u.b(new RegExp('^(?!Remove|Change|Return).*'+v)).first()
  await b.waitFor({state:'visible'});if(!await b.isEnabled())throw Error('Not selectable '+v)
  await key('Enter')
  const chosen=v.startsWith('M-')?u.b(new RegExp('Change.*'+v+'|'+v+'.*Change')):u.b(new RegExp('Remove.*'+v))
  if(!await chosen.count()){
   part.findings.push({initial:'Enter in exact-ID search did not select '+v,focus:await focus()})
   await state('enter-'+v,true,'details')
   await enter(b)
   part.findings.push({recovery:'Tab to '+v+' then Enter'})
  }
  if(!await chosen.count())throw Error('Cannot confirm selected '+v)
 }
 async function keyboardBegin(){
  await enter('#newLoan')
  if(await u.loc('#find').isVisible())await tabTo('#find')
 }
 async function basket(){
  if(i){
   await api.begin();await api.person('M-001');await api.tool('T-002');await api.tool('T-003');await api.review();await api.dates(due,note)
  }else{
   await keyboardBegin();await byId('M-001');await byId('T-002');await byId('T-003')
   if(await u.loc('#due').inputValue()!==due)await u.fill('#due',due)
   await tabTo('#note');await insert(note)
  }
  await state('basket',false,'details')
  if(i)await api.commit();else await enter(u.b(/^Check out/))
  await u.wait(170)
 }
 async function ret(asset){
  if(i)return api.ret(asset)
  const x=u.b(new RegExp('Return .*'+asset))
  await enter(x);await u.wait(125)
 }
 async function undo(){if(i)return u.hit('#undo');await enter('#undo');await u.wait(125)}
 async function attempt(no,fn){
  begin(no)
  try{
   if(s){
    part.viewport=await info(p);part.url=p.url()
   }
   await fn()
   part.completed=now()
  }catch(e){
   part.interruption=e.message;console.log(a,width,id,e.message.slice(0,420))
   await state('first-interruption',true,'details').catch(()=>{})
  }finally{
   if(s){part.errors=[...s.errors];part.externalRequests=[...s.outside]}
   save();console.log(a,width,id,part.completed?'done':'interrupted',part.files.length)
  }
  return !!part.completed
 }
 async function part1(){
  await attempt(1,async()=>{
   await fresh();await state('open')
   for(const [name,rg] of [['overdue',/^Overdue/],['partial',/^Partial/],['complete',/^(Completed|Returned)/],['all',/^All/]]){
    await u.hit(u.b(rg));await state(name)
   }
   await api.begin()
   await u.fill('#find','Jamie Park');await state('members',false,'details')
   await u.fill('#find','M-001');await state('member-id');await api.person('M-001')
   await u.fill('#find','Cordless drill');await state('copies',true,'details')
   await u.hit(u.b(/^Cancel$/));await output('01-inventory');await end()
  })
  let passed3,held
  if(!suffix){
  await attempt(2,async()=>{
   await fresh(orig,null);await state('original')
   await u.hit('#newLoan');await u.hit('#member');await u.hit(u.b(/M-003/))
   await u.hit('#asset');await u.hit(u.b(/T-004/))
   await api.dates(due,legacy);await state('original-draft')
   await api.commit();await state('original-loan')
   await output('02-legacy')
   await reopen(a);await state('upgraded',true);await output('02-upgraded')
   await ret('T-004');await state('upgraded-return');await output('02-return')
   await undo();await state('upgraded-undo');await output('02-undo');await end()
  })
  passed3=await attempt(3,async()=>{
   await fresh()
   await basket();await state('committed',true);await output('03-S3')
  })
  held={s,u,p,api};s=null
  await attempt(4,async()=>{
   await fresh()
   const costStart=log.length
   await keyboardBegin();await byId('M-001');await byId('T-002');await byId('T-003')
   await state('first-basket',false,'details')
   const x=u.b(/Remove .*T-003/)
   await enter(x);await state('removed',false,'details')
   await enter(u.b(/Change/),true)
   await byId('M-007');await byId('T-009')
   const submit=u.b(/^Check out/)
   await tabTo(submit,true)
   await state('revised',true,'details')
   await key('Enter');part.keyboardJourney=log.slice(costStart)
   await state('after-commit')
   await output('04-keyboard');await end()
  })
  }
  await attempt(5,async()=>{
   for(const test of ['unavailable','empty','duplicate']){
    await fresh()
    await api.begin();await api.person('M-001')
    if(test==='unavailable'){
     await u.fill('#find','T-001')
     const x=u.loc('dialog[open]').getByRole('button',{name:/T-001/}).first()
     if(await x.count())part.findings.push({unavailableDisabled:!await x.isEnabled()})
     await key('Enter')
    }else if(test==='empty'){
     const x=u.b(/^Check out/).first()
     part.findings.push({emptyDisabled:!await x.isEnabled()})
     if(await x.isEnabled())await u.hit(x);else await key('Control+Enter')
    }else{
     await u.fill('#find','T-002');await api.tool('T-002');await state('first-add')
     const candidate=u.loc('dialog[open]').getByRole('button',{name:/^(?!Remove).*T-002/}).first()
     if(await candidate.count()&&await candidate.isEnabled())await u.hit(candidate)
     else part.findings.push({duplicate:'Second choice absent or disabled in the tool picker.'})
    }
    await state(test,test==='unavailable','details')
    if(await u.b(/^Cancel$/).isVisible())await u.hit(u.b(/^Cancel$/))
    await output('05-'+test);await end()
   }
  })
  if(s)await end();if(!held)return false;({s,u,p,api}=held);return passed3
 }

 async function part2(){
  if(!await attempt(6,async()=>{
   await ret('T-002');await state('partial',true);await output('06-first-return')
   await undo();await state('undo');await output('06-undo')
   await ret('T-002');await state('partial-again');await output('06-repeated-return')
  }))return
  if(!await attempt(7,async()=>{
   await reopen();await state('reopened');await output('07-reopened')
   await undo();await state('undo');await output('07-undo')
   await ret('T-003');await state('corrected',true);await output('07-corrected')
  }))return
  let H
  await attempt(8,async()=>{
   await tabTo('#search');await insert('M-001');await state('filtered',true)
   H=await output('08-H')
  })
  await attempt(9,async()=>{
   await state('same-filter');await output('09-full',true)
  })
  if(!H)return
  await attempt(10,async()=>{
   await fresh(a,H)
   await state('received');await output('10-received')
   await undo();await state('received-undo');await output('10-undo')
   await ret('T-002');await state('first-return');await output('10-first')
   await ret('T-003');await state('second-return');await output('10-complete')
   await keyboardBegin();await byId('M-008');await byId('T-003')
   await state('next-basket',false,'details');await enter(u.b(/^Check out/))
   await state('next-loan');await output('10-next')
   await reopen();await state('reopened-next',true);await output('10-reopened')
  })
 }
 async function phone(){
  await attempt(i+10,async()=>{
   await fresh();await state('initial')
   let start=log.length
   const ticks=(name)=>{(part.cost??={})[name]=log.slice(start);start=log.length}
   await basket();await state('committed');ticks('lend')
   await output('phone-checked');start=log.length
   await ret('T-002');await state('partial');ticks('returnFirst')
   await output('phone-partial');start=log.length
   await undo();await state('undo');ticks('undo')
   const file=await output('phone-send');ticks('send')
   const first={errors:s.errors,outside:s.outside,view:await info(p)}
   await fresh(a,file);part.sender=first
   await state('received');ticks('receive')
   await output('phone-received');start=log.length
   await ret('T-003');await state('receiver-return',true);ticks('returnSecond')
   await output('phone-final')
  })
 }
 try{
  if(i)await phone()
  else if(await part1())await part2()
 }finally{
  await end();rec.finished=now();save()
 }
}
run(async()=>{
 for(const a of process.argv.slice(2)){
  if(a==='Y12'){await trial(a,0,'-recovery');continue}
  await trial(a)
  for(const i of [1,2])await trial(a,i)
 }
})

