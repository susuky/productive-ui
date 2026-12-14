const {run,aliases,sizes,delay,path,base,out,write,fs,read}=require('./runner.cjs')
const {controls}=require('./ui.cjs')
const {gesture}=require('./gestures.cjs')
const sample=read(path.join(base,'original/session.json')),oracle=read(path.join(base,'judging/oracle.json'))
async function trial(a,test,fresh){
 const size=sizes[test==='SR11'?1:test==='SR12'?2:0]
 const dir=path.join(out,'core',a,test)
 fs.mkdirSync(dir,{recursive:true})
 let log=[],errors=[],s,failed=null
 const openPage=async (target=a,context=null)=>controls(a,await fresh(target,size,errors,log,context),dir)
 const reopen=async()=>{let c=s.c;await s.p.close();log.push('close and open new tab, same context');s=await openPage(a,c)}
 const persisted=async name=>{await delay(90);let state=await s.p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));write(path.join(dir,name+'.json'),state);return state}
 const editValues=async values=>{for(const [key,value] of Object.entries(values))await s.type('#'+key,value)}
 const seek=async id=>s.act(s.L('button[aria-label="Seek to '+id+'"],button[aria-label="Seek '+id+'"]').first())
 const filter=async v=>{await s.type('#find',v);await delay(160)}
 const undo=async()=>{await s.act('#undo');await delay(150)}
 const select=async id=>{await s.selectList(id);await delay(180)}
 const inspect=async name=>{await s.shot(name,100);return persisted(name)}
 const press=async key=>{log.push(['press',key]);await s.p.keyboard.press(key)}
 try{
 s=await openPage(test==='SR01'?'original/product':a)
 if(test==='SR01'){
  await s.open(path.join(base,'judging/upgrade-session.json'),550)
  await s.shot('starter',250)
  await s.download('starter-U')
  await reopen();await s.shot('upgrade')
  await s.download('U')
  for(let i=1;i<=3;i++){await undo();await s.shot('undo-'+i);await s.download('undo-'+i)}
 }else if(test==='SR02-03'){
  await s.shot('wave')
  await filter('Bell')
  for(const id of ['R02','R03']){await select(id);await s.shot(id);log.push({filter:'Bell',id,rows:await s.L('#regions').innerText()})}
  await filter('')
  await s.p.waitForFunction(()=>document.querySelector('audio').readyState>=3)
  const media=await s.p.evaluateHandle(()=>{
   let player=document.querySelector('audio'),rows=[],last='',listeners=[]
   const sample=event=>rows.push({phase:last,event,at:performance.now(),ms:Math.round(player.currentTime*1000),paused:player.paused,ready:player.readyState})
   for(let name of ['play','playing','seeking','seeked','pause','waiting','ended','timeupdate']){
    const fn=()=>sample(name)
    player.addEventListener(name,fn);listeners.push([name,fn])
   }
   let timer=setInterval(()=>sample('tick'),30)
   return {mark:label=>{last=label;sample('mark')},stop:()=>{clearInterval(timer);for(let [name,fn] of listeners)player.removeEventListener(name,fn);return {rows,durationMs:Math.round(player.duration*1000),rate:player.playbackRate,src:player.currentSrc}}}
  })
  const mark=async label=>media.evaluate((o,v)=>o.mark(v),label)
  const playback=async()=>a==='W14'?s.act('#recording',{position:{x:25,y:21}}):s.act('#play')
  await mark('play');await playback();await delay(430);await playback();await delay(180)
  await mark('seek-R02');await seek('R02');await delay(230)
  await select('R03')
  await mark('preview-R03');await s.act('#preview');await delay(1630)
  await s.shot('preview-ended',60)
  await mark('seek-R03');await seek('R03');await delay(180)
  await mark('normal-R03');await playback();await delay(1800);await playback();await delay(120)
  const m=await media.evaluate(o=>o.stop());await media.dispose();write(path.join(dir,'media.json'),m)
  await s.shot('continued-play',100)
  console.log(a,'media',m.rows.filter(r=>['play','playing','seeked','pause'].includes(r.event)).map(r=>r.event+'='+r.ms).join(' '))
 }else if(['SR04','SR11','SR12'].includes(test)){
  if(a==='W30'&&s.phone)await select('R04');else await s.selectWave('R04')
  await s.shot('selected',380)
  let before=sample
  for(let i=0;i<3;i++)before=await gesture(a,s,dir,['body','start','end'][i],i,before)
  if(s.phone){
   await s.edit('R04');await editValues({start:5073,end:10041});await s.shot('pending',100);await s.save()
   await s.shot('corrected',350);await s.download('corrected')
  }else await s.download('after-drags')
 }else if(test==='SR05'){
  await select('R04');await s.edit('R04')
  await editValues({start:5073,end:10041});await s.save()
  await s.download('valid');await s.shot('valid')
  await s.edit('R04')
  for(const [i,[start,end]] of oracle.invalidR04.entries()){
   if(!(await s.L('#start').isVisible())){await select('R04');await s.edit('R04')}
   if(i)await editValues({start:5073,end:10041})
   await editValues({start,end})
   let values=await s.L('#start,#end').evaluateAll(es=>es.map(e=>e.value))
   log.push({attempt:i+1,requested:[start,end],entered:values})
   if(values[0]===String(start)&&values[1]===String(end))await s.save()
   await inspect('invalid-'+(i+1))
  }
  await reopen();await inspect('reopened')
  await undo();await s.shot('restored');await s.download('restored')
 }else if(test==='SR06'){
  await select('R03');await filter('Bell');await s.shot('filtered',100);await filter('');await s.shot('cleared',100)
  await s.edit('R03');await s.type('#note','East gate draft 47');await s.shot('pending',110)
  if(a==='W30'){
   await press('Shift+Tab');await s.p.mouse.wheel(0,200);await press('Tab');await s.shot('modal-focus',130);await s.act('#close')
  }
  await select('R02');await s.edit('R02');await s.shot('R02',100)
  if(a==='W30')await s.act('#close')
  await select('R03');await s.edit('R03');await s.shot('resumed',100)
  await s.save();await s.download('committed')
  await s.edit('R03');await s.type('#note','Withdraw this change');await s.shot('withdraw',100)
  await s.act(a==='W30'?'#discard':'#cancel');await s.shot('cancelled',150)
  await s.download('cancelled')
  await s.edit('R03');await s.shot('revisited',100)
 }else if(test==='SR07'){
  let k=s.p.keyboard
  const nav=async selector=>{
   const visited=[]
   for(let i=0;i<=100;i++){
    const el=await s.p.evaluate(selector=>{let e=document.activeElement;return {matched:e.matches(selector),name:e.id||e.ariaLabel||e.title||e.innerText?.slice(0,24)||e.tagName}},selector)
    visited.push(el.name)
    if(el.matched){log.push({tabTo:selector,visited});return}
    await k.press('Tab')
   }
   log.push({unreached:selector,visited});throw Error('Unreachable by Tab: '+selector)
  }
  const activate=async selector=>{await nav(selector);await press('Enter');await delay(240)}
  const input=async (selector,value)=>{await nav(selector);await press('Control+a');await k.type(String(value),{delay:20});log.push(['typed',value])}
  await activate('#add');await input('#label','Rail');await input('#start',11231);await input('#end',12367);await input('#note','Platform')
  await s.shot('adding',100);await activate('#form button[type=submit]')
  let state=await inspect('added')
  let id=(state.regions||state.session?.regions).find(r=>r.label==='Rail')?.id
  if(!id)throw Error('Rail not committed')
  if(a==='W30')await activate('button[aria-label="Edit '+id+'"]')
  await input('#note','Platform 2');await activate('#form button[type=submit]');await inspect('edited')
  await activate(a==='W32'?'#delete':'button[aria-label="Delete '+id+'"]')
  await inspect('removed');await activate('#undo');await inspect('restored')
 }else if(test==='SR08-10'){
  await s.open(path.join(base,'original/session.json'),1500)
  await s.shot('opened',160)
  await select('R01');await s.edit('R01')
  await editValues({start:1237,end:3429,note:'Opening take.'});await s.save()
  await select('R03');await s.edit('R03')
  await s.type('#note',oracle.H.find(r=>r.id==='R03').note);await s.shot('last-edit',140);await s.save()
  await filter('Bell');await s.shot('H-filter',220)
  const file=await s.download('H')
  if(await s.L('#find').inputValue()!=='Bell')await filter('Bell')
  await s.shot('CSV-filter',100);await s.download('H',true)
  await s.c.close();log.push('new receiving context');s=await openPage();await s.open(file,3600)
  await s.shot('received',120);await s.download('received')
  await undo();await s.shot('one-undo',180);await s.download('one-undo')
  await select('R02');await s.edit('R02');await editValues({start:4153,end:6254});await s.save()
  await s.shot('continued',350);await s.download('continued')
 }
 console.log(a,test,'complete',errors)
 }catch(e){failed=e.stack;console.log(a,test,'INTERRUPTED',failed.slice(0,500));await s?.shot('blocked',100).catch(()=>{})}
 finally{await s?.c.close();write(path.join(dir,'log.json'),{alias:a,size,test,errors,failed,log})}
}
run(async({fresh})=>{
for(const a of aliases)for(const test of ['SR01','SR02-03','SR04','SR05','SR06','SR07','SR08-10','SR11','SR12']){
 if(process.env.ALIASES&&!process.env.ALIASES.split(',').includes(a))continue
 if(process.env.TESTS&&!process.env.TESTS.split(',').includes(test))continue
 await trial(a,test,fresh)
}
}).catch(e=>{console.error(e);process.exitCode=1})