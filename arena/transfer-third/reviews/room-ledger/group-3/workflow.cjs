const {aliases,sizes,run,write,seed,fixture,edit,file}=require('./runner.cjs')
const ui=require('./ui.cjs'),fs=require('node:fs')
const base=process.env.ROOM_PASS||'workflow'
const choose=(process.env.ROOM_ALIASES||aliases.join(',')).split(',')
function bind(x,folder){
 let u=ui(x)
 const {snap,stable,events}=x, prefix=base+'/'+folder+'/'
 const record=async(s,save=false)=>{
  await snap(prefix+s)
  const locus=await x.page.locator('body').ariaSnapshot()
  const target=await u.role('heading',/^[23]F (交誼廳|[23]\d\d)$/).allInnerTexts()
  const value=await u.note.inputValue()
  const selected=x.alias==='original'?await u.role('combobox','巡檢狀態').inputValue():locus.match(/radio "([^"]+)" \[checked\]/)?.[1]
  const rooms=locus.split('\n').filter(t=>t.includes('button "選取 ')).map(r=>r.match(/選取 ([23]F [23]\d\d|[23]F 交誼廳)/)?.[1])
  const undo=u.button(/^復原/)
  const info={target,value,selected,rooms,undo:await undo.allInnerTexts(),undoEnabled:await undo.isEnabled(),noteBox:await u.note.boundingBox(),saveBox:await u.button('儲存').boundingBox()}
  events.push({screen:s,...info})
  write(prefix+s+'.json',info)
  if(save)await u.download(prefix+s+'-download.json')
  write(prefix+'actions.json',events)
  return info
 }
 const restore=async()=>{await u.use(u.button(/^復原/));await stable()}
 async function filter(name,to){
  const control=u.role('combobox',name)
  await u.keyTo(control)
  const options=await control.getByRole('option').allTextContents()
  const dest=options.findIndex(v=>v.trim()===to)
  if(dest===-1)throw Error('filter '+to+' not in '+options)
  await x.page.keyboard.press('Home')
  for(let i=0;i<dest;i++)await x.page.keyboard.press('ArrowDown')
  await x.page.keyboard.press('Enter');await stable()
 }
 async function chooseRoom(name){
  const room=u.button(new RegExp('^選取 '+name+'( |$)'))
  if(x.phone){
   const box=await room.boundingBox()
   const h=x.page.viewportSize().height
   events.push({before306:box,screenHeight:h})
   if(!box||box.y<0||box.y+box.height>h||x.alias==='V03'&&h===480){
    await u.use(u.button(/^上一間/))
   }else await u.use(room)
  }else await u.use(room)
  await stable()
 }
 async function reopen(){await x.reopen();u=ui(x)}
 return {get u(){return u},record,restore,filter,chooseRoom,reopen}
}
async function guard(x,folder,task){
 const prefix=base+'/'+folder+'/'
 try{await task(bind(x,folder));console.log(folder,'ok');return true}
 catch(error){
  await x.snap(prefix+'first-failure').catch(()=>{})
  write(prefix+'first-failure.log',error.stack)
  write(prefix+'actions.json',x.events)
  console.log(folder,error.message);return false
 }finally{await x.close()}
}
async function desktop(open,a){
 const dir=a+'/desktop'
 await guard(await open(a,sizes[0],true),a+'/migration',async b=>{await b.record('01-install',true)})
 return guard(await open(a,sizes[0]),dir,async b=>{
  await b.u.receive()
  await b.record('02-unchanged',true)
  await b.restore()
  await b.record('03-imported-undo',true)
  await b.u.receive()
  await b.filter('樓層','2F');await b.filter('狀態','待修')
  await b.record('04-2F',true)
  await b.chooseRoom('2F 交誼廳')
  await b.record('05-lounge-2F')
  await b.filter('樓層','3F');await b.filter('狀態','待檢')
  await b.record('04-3F',true)
  await b.chooseRoom('3F 交誼廳')
  await b.record('05-lounge-3F')
  await b.filter('狀態','全部狀態')
  await b.chooseRoom('3F 交誼廳')
  await b.u.change('待修',edit)
  await b.record('06-changed',true)
  await b.restore()
  await b.record('07-undo',true)
  await b.u.change('待修',edit)
  await b.reopen()
  await b.record('08-reopened',true)
  await b.restore()
  await b.record('07-reopened-undo',true)
 })
}
async function original(open,a,desk){
 await guard(await open('original',sizes[0]),a+'/original',async b=>{
  await b.u.receive(desk);await b.record('09-original-received-first',true)
  await b.restore();await b.record('09-original-undo',true)
 })
}
async function phone(open,a,s,desk){
 const folder=a+'/phone-'+s.join('x')
 const ok=await guard(await open(a,s),folder,async b=>{
  await b.u.receive(desk)
  await b.record('10-received-first')
  await b.restore();await b.record('11-undo',true)
  await b.u.change('完成','已補杯子')
  await b.record('11-lounge',true)
  await b.chooseRoom('3F 306')
  const selected=await b.record('11-select-306')
  if(!selected.target.some(v=>v.includes('306')))throw Error('Wrong target '+selected.target)
  await b.u.change('完成','門窗正常')
  await b.record('11-finished',true)
 })
 if(ok)await guard(await open(a,sizes[0]),folder+'/back',async b=>{
  await b.u.receive(file(base+'/'+folder+'/11-finished-download.json'))
  await b.record('12-received-first',true)
  await b.restore()
  await b.record('12-undo',true)
 })
}
run(async open=>{
 for(const a of aliases.filter(v=>choose.includes(v))){
  const desk=file((process.env.ROOM_SOURCE||base)+'/'+a+'/desktop/08-reopened-download.json')
  if(!process.env.ROOM_SOURCE&&!await desktop(open,a))continue
  if(!process.env.ROOM_PHONES)await original(open,a,desk)
  if(process.env.ROOM_DESKTOP)continue
  for(const s of sizes.slice(1))if(!process.env.ROOM_PHONES||process.env.ROOM_PHONES.split(',').includes(s.join('x')))await phone(open,a,s,desk)
 }
})
