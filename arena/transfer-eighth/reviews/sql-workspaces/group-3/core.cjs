const {fs,path,sleep,viewport}=require('./ui.cjs')
const {run}=require('./visual.cjs')
const {A,B,C}=require('../../judging/queries.json')
const vname='Verification',changeB=B.currentSQL.replace('ORDER BY booking_id;', 'ORDER BY booking_id DESC;')
const broken='SELECT * FROM absent_review_probe;', select='SELECT COUNT(*) AS workshop_count FROM workshops;'
const dName='Notes — 回訪',dNew='Notes — 回訪完成',dSQL='SELECT note FROM bookings WHERE booking_id = 105;'
const VSQL="SELECT booking_id,status,paid_twd,coalesce(note,'<NULL>') AS memo,(SELECT count(*) FROM people) AS people,(SELECT count(*) FROM workshops) AS workshops,(SELECT count(*) FROM bookings) AS bookings,(SELECT count(*) FROM confirmed_roster) AS confirmed,(SELECT sum(paid_twd) FROM bookings) AS total FROM bookings WHERE booking_id=105;"
const allSQL="SELECT 'people' AS entity, json_array(person_id,name,email) AS record FROM people UNION ALL SELECT 'workshops',json_array(workshop_id,title,starts_on,capacity,fee_twd) FROM workshops UNION ALL SELECT 'bookings',json_array(booking_id,person_id,workshop_id,booked_on,status,paid_twd,note) FROM bookings UNION ALL SELECT 'confirmed_roster',json_array(workshop_id,title,person_id,name,paid_twd,note) FROM confirmed_roster;"
const opts={
 Y14:{edit:'#edit-query',name:'#query-name',note:'#query-description',ok:'#save-query',remove:'#remove-query',download:'#download-sql',switch:'#switch-query'},
 Y33:{edit:'#more',name:'#query-name',note:'textarea:visible',ok:'#confirm',remove:'Remove query',switch:'#switch-query',filter:'input[type=search]:visible'},
 Y03:{edit:'#query-menu',name:'#query-name',note:'#query-note',ok:'#submit-query',remove:'#delete-query',filter:'#filter',download:'#download-sql',switch:'#switch-query'},
 Y05:{edit:'#query-menu',name:'#query-name',note:'#edit-note',ok:'#submit-query',remove:'#remove-query',switch:'#switcher',filter:'#filter'}
}
const now=()=>new Date().toISOString()
async function journey(s){
 const alias=s.alias,f=s.f,o=opts[alias],dir=s.dir
 const q=x=>s.q(x),btn=n=>s.btn(n),act=x=>s.act(x),sw=n=>f.switch(n)
 const a14=alias==='Y14',a33=alias==='Y33',a03=alias==='Y03',a05=alias==='Y05'
 const log={alias,configuredViewport:[s.w,s.h],start:now(),steps:[]}
 let r
 function write(){fs.writeFileSync(path.join(dir,'actions.json'),JSON.stringify(log,null,2)+'\n')}
 async function shot(n){await s.snap(n+'.png');r.images.push(n+'.png')}
 async function step(n,fn){
  if(n<(+process.env.FROM||1)||n>(+process.env.TO||12))return
  s.events=[];r={id:'SW'+String(n).padStart(2,0),start:now(),images:[],actions:s.events};log.steps.push(r)
  try{await fn();r.completed=true}
  catch(e){r.error=e.message.slice(0,1000);r.stack=e.stack.split('\n').filter(x=>x.includes('/group-3/')).slice(-5);console.log(s.w,n,r.error,r.stack)
   if(s.p&&!s.p.isClosed()){await shot(r.id+'-stop');r.visible=await q('body').ariaSnapshot();console.log(r.visible.split('\n').filter(l=>!/ (row|cell|columnheader)/.test(l)).join('\n').slice(-1400))}
   throw e
  }finally{r.end=now();write();console.log(s.w,r.id,r.completed?'done':'stopped',r.actions.length)}
 }
 async function close(){let l=s.p.getByRole('dialog').filter({has:s.btn(/^Close( workspace)?$/i)});if(await l.isVisible()){await act(l.getByRole('button',{name:/^Close( workspace)?$/i}).first())}}
 async function out(name){let fn=await s.save(name+'.json',f.export);await close();return fn}
 async function inp(fn){await s.open('index.html');await f.import(fn);await sleep(200);return await state()}
 async function state(){return {...await s.summary(),display:(await q('main').innerText()).split('run')[0].slice(0,420)}}
 async function schema(){
  await act('#show-tables');let tables=await s.rows()
  let target=btn(/^workshops$/i);if(!await target.isVisible())target=s.txt('workshops').last()
  await act(target);return {tables,fields:await s.rows()}
 }
 async function runSQL(sql){await s.edit(sql);await s.native();return s.rows()}
 async function editprops(){
  await act(o.edit)
  if(!a14)await act(a03?'#edit-query':a05?'#rename-query':s.btn('Rename query'))
 }
 async function label(){return {name:await q(o.name).inputValue(),note:a33?null:await q(o.note).inputValue()}}
 async function props(){
  let v={sql:await s.content()}
  if(a33){let l=s.p.getByRole('textbox',{name:'Query note'});if(!await l.isVisible())await act('#note-toggle')
   v.note=await l.inputValue();v.name=await q(s.mobile?'#switch-query':'button[aria-label^="Rename query "]:visible').innerText()
  }else{await editprops();Object.assign(v,await label());await act(btn('Cancel'))}
  return v
 }
 async function rename(n){await editprops();let before=await label();await s.put(o.name,n);await act(o.ok);return before}
 async function remove(){
  await act(o.edit);await act(a33?btn('Remove query'):o.remove)
  let ok=s.p.getByRole('dialog').getByRole('button',{name:/^Remove( query)?$/i})
  if(await ok.isVisible()){s.events.push('Confirm remove '+await ok.innerText());await act(ok)}
  return (await q('body').innerText()).split('\n').filter(l=>/undo|removed/i.test(l))
 }
 async function verify(){
  await f.second(vname,VSQL,'');await s.native()
  let result=await s.rows();let removed=await remove()
  return {sql:VSQL,result,removed}
 }
 async function backA(){if(await s.content()!==A.currentSQL)await sw(A.name);return await state()}
 async function kbFocus(l){
  let target=q(l),seen=[],matches=async()=>target.evaluate(e=>e===document.activeElement)
  await target.waitFor({state:'visible',timeout:1800})
  for(let i=0;i<44;i++){
   if(await matches()){
    let rec=await target.evaluate(e=>{const st=getComputedStyle(e),box=e.getBoundingClientRect();return {control:e.id||e.getAttribute('aria-label')||e.innerText,focusVisible:e.matches(':focus-visible'),outline:st.outline,shadow:st.boxShadow,rect:[box.x,box.y,box.width,box.height],inViewport:box.bottom>0&&box.top<innerHeight&&box.right>0&&box.left<innerWidth}})
    r.keyboard.push({...rec,via:seen});return
   }
   let el=await s.p.evaluate(()=>{let a=document.activeElement;return a.id||a.getAttribute('aria-label')||a.innerText.slice(0,12)||a.localName})
   seen.push(el)
   if(el==='editor')await s.key('Escape')
   else{await s.p.keyboard.press('Tab');s.events.push('Key Tab')}
  }
  throw Error('Keyboard did not reach '+target+' via '+JSON.stringify(seen))
 }
 async function useKeyboard(){
  r.keyboard=[];const orig=s.act
  s.act=async l=>{await kbFocus(l);if(await q(l).evaluate(e=>e.localName==='button'||e.localName==='a')){if(!r.focusShot&&String(l).includes('query')&&await q(l).evaluate(e=>e.matches(':focus-visible'))){await shot('SW11-focus');r.focusShot=true}await s.key('Enter');await sleep(100)}}
  try{
   await f.second(dName,dSQL,'')
   await sw(A.name);r.before=await state();await sw(dName)
   await kbFocus('#editor');await s.key('Control+Enter');await sleep(300);r.executed=await state()
   r.rename=await rename(dNew);r.afterRename=await state();await sw(A.name);r.final=await state()
  }finally{s.act=orig}
 }
 const insert=s.type.bind(s)
 s.type=async t=>t===''?s.key('Backspace'):insert(t)
 let handoff=path.resolve(dir,'H.json')
 try{
 await step(1,async()=>{
  r.formats={}
  for(const ext of ['sql','sqlite']){
   let file='fixtures/workshop.'+ext,t=r.formats[ext]={}
   if(s.mobile){await s.open('#'+file);t.input='fixture URL'}
   else{
    await s.open('index.html')
    let target=a03?q('header label:visible').first():btn(/^open file$/i).first()
    await s.upload(path.resolve('../..',alias,file),()=>act(target));await sleep(500);t.input='native file chooser'
   }
   t.viewport=await viewport(s.p);t.initial=await state()
   await runSQL(broken);t.error=(await q('body').innerText()).split('\n').filter(x=>/no such table/i.test(x))
   t.schema=await schema()
   t.counts=await runSQL(VSQL);t.data=await runSQL(allSQL)
   await s.p.goto(s.url+'settings.html');await sleep(200);t.settings={heading:await q('h1').first().innerText(),labels:await q('label').allInnerTexts(),back:await s.p.getByRole('link',{name:/back/i}).isVisible()}
   await s.c.close()
  }
 })
 await step(2,async()=>{
  await s.open();Object.assign(log,await viewport(s.p));r.initial=await state()
  await f.first(A.name,A.originalSQL,A.note);r.saved=await state();r.props=await props();await s.native();r.executed=await state()
 })
 await step(3,async()=>{
  await f.second(B.originalName,B.currentSQL,B.note);r.b0=await state()
  await sw(A.name);r.a0=await state()
  await s.edit(A.currentSQL);r.changed=await state();await sw(B.originalName);r.b=await props();r.bDisplay=await state()
  await sw(A.name);r.a=await props();r.aDisplay=await state()
 })
 await step(4,async()=>{
  await sw(B.originalName);r.before=await rename(B.name);r.renamed=await state()
  r.removed=await remove();r.afterRemoval=await state();await shot('SW04-undo')
  await act(btn(/^Undo/i));r.afterUndo=await state();if(await s.content()!==B.currentSQL)await sw(B.name)
  r.b=await props();await sw(A.name);r.a=await props();await out('SW04-undo')
 })
 await step(5,async()=>{
  await f.second(C.name,broken+'\n'+select,'')
  await act('#editor');await s.key('Control+End');await s.p.keyboard.down('Shift')
  for(let _ of select)await s.p.keyboard.press('ArrowLeft')
  await s.p.keyboard.up('Shift');s.events.push('Shift+ArrowLeft × '+select.length)
  r.selected=await s.p.evaluate(()=>getSelection().toString());r.editor=await s.content()
  if(r.selected!==select)throw Error('selection mismatch '+JSON.stringify(r.selected))
  await s.key('Control+Enter');await sleep(200);r.execution=await state();await shot('SW05-selection');r.schema=await schema();await sw(A.name);r.a=await props()
 })
 await step(6,async()=>{
  await sw(C.name);await s.edit(C.currentSQL);await sw(A.name)
  r.before=await verify()
  await sw(C.name);r.ready=await state();await s.native();r.result=await state();await shot('SW06-run')
  await sw(A.name);r.final=await state();await sleep(1100)
 })
 await step(7,async()=>{
  s.events.push('Close H tab');await s.p.close();await s.open('index.html',false)
  r.reopened=await state();await shot('SW07-reopen');r.a=await props()
  r.verify=await verify();r.final=await backA()
 })
 await step(8,async()=>{
  if(o.filter){
   if(s.mobile)await act(o.switch)
   let filter=s.p.getByRole('searchbox')
   await s.put(filter,'Attendance');r.filter={input:await filter.inputValue(),listed:(await q('body').ariaSnapshot()).split('\n').filter(l=>/button|searchbox/.test(l)).slice(0,26)}
   await shot('SW08-filter');if(s.mobile)await act(btn(/^Close quer/i))
  }
  handoff=await out('H')
  r.active=await state()
 })
 await step(9,async()=>{
  await s.save('A.sql',async()=>{
   if(a14)await act(o.download)
   else if(a33&&!s.mobile)await act(btn('.sql'))
   else{await act(o.edit);await act(btn(/Download query/i))}
  })
  await close();r.after=await state()
 })
 await step(10,async()=>{
  if(process.env.RECEIVE)handoff=path.resolve(process.env.RECEIVE,alias,s.w+'x'+s.h,'H.json')
  r.open=await inp(handoff);await sw(B.name);r.b=await state();await s.native();r.runB=await state()
  r.verify=await verify();r.a=await backA();await out('received')
 })
 await step(11,async()=>{
  if(process.env.KEYS){handoff=path.resolve(process.env.KEYS,alias,s.w+'x'+s.h,'H.json');await inp(handoff)}
  await useKeyboard();await out('renamed')
 })
 await step(12,async()=>{
  if(process.env.TOUCH)handoff=path.resolve(process.env.TOUCH,alias,s.w+'x'+s.h,'H.json')
  r.open=await inp(handoff);await sw(B.name);r.b0=await state();await s.edit(changeB);r.changed=await state()
  await sw(A.name);r.a=await state();await sw(B.name);r.b=await state()
  let fn=await out('descending');r.received=await inp(fn);await shot('SW12-received')
  await sw(A.name);r.a2=await state();await sw(B.name);r.b2=await state();await out('continued')
 })
 }catch(e){log.stoppedAt=r.id}
 finally{log.end=now();write();await s.end()}
}
run(journey,process.env.DIR||'core')

