'use strict'
const $ = id => document.getElementById(id)
const key = 'subtitle-studio.project'
const film = $('film')
const fresh = () => ({ name:'Untitled.vtt', cues:[], selected:0, header:'WEBVTT', extras:[] })
const blank = () => ({ track:fresh(), history:[], video:'', demo:false, at:0 })
let project = blank(), url, fail = '', typing = false,frame, loaded = false
const track = () => project.track
const cue = () => track().cues[track().selected]
const duration = () => loaded ? Math.round(film.duration * 1000) : 0
const limit = () => duration() || track().cues.reduce((max, c) => Math.max(max, c.end), 10000)
const label = t => VTT.format(t)
const icon = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' + d + '"/></svg>'
function announce(msg='', problem=false) {
  $('message').classList.toggle('warn',problem)
  $('message').textContent = msg
}
function alertUser(msg='') {
  $('alert').hidden = !msg && !fail
  $('alert').textContent = [fail, msg].filter(Boolean).join(' ')
}
function save() {
  try {
    localStorage.setItem(key,JSON.stringify(project))
    $('save').textContent = 'Saved locally'
    if(fail.startsWith('Changes')) { fail=''; alertUser() }
  } catch {
    fail='Changes are unsaved. Download project JSON in Files or free browser space.'
    $('save').textContent='Unsaved'
    alertUser()
  }
}
function snapshot(action) {
  typing=false
  project.history.push({action, track:structuredClone(track()), at:project.at})
  if(project.history.length>25)project.history.shift()
}
function buttons(){
  const action=project.history.at(-1)?.action
  $('undo').disabled=!action
  $('undo').title=action?'Undo '+action+' (Ctrl / ⌘ Z)':'Undo'
  $('undo').setAttribute('aria-label',action?'Undo '+action:'Undo')
  $('export').disabled=!track().cues.length
  $('backup').disabled=$('welcome').hidden===false
}
function clock() {
  const t=project.at
  $('clock').textContent=label(t)
  $('seek').value=t
  $('seek').setAttribute('aria-valuetext',label(t))
  $('head').style.left=Math.min(t/limit()*100,100)+'%'
  const active=[]
  track().cues.forEach((c,i)=>{
    if(t>=c.start && t<c.end)active.push(i)
  })
  const id=active.join(',')+':'+active.map(i=>track().cues[i].text).join('\n')
  const box=$('subtitles')
  if(box.dataset.current===id)return
  box.dataset.current=id
  box.replaceChildren()
  document.querySelectorAll('.playing').forEach(row=>row.classList.remove('playing'))
  for(const i of active) {
    const c=track().cues[i]
    $('rows').children[i]?.classList.add('playing')
    const line=document.createElement('span')
    line.textContent=new VTTCue(0,1,c.text).getCueAsHTML().textContent
    if(box.firstChild)box.append(document.createElement('br'))
    box.append(line)
  }
}
function seek(ms) {
  project.at=Math.max(0,Math.min(ms,limit()))
  if(loaded)film.currentTime=project.at/1000
  clock()
}
function sync(){
  if(loaded)project.at=Math.round(film.currentTime*1000)
  clock()
  if(!film.paused)frame=requestAnimationFrame(sync)
}
function timeline(){
  const total=limit()
  $('seek').max=total
  $('length').textContent=label(total).split('.')[0]
  $('markers').replaceChildren()
  for(const [i,c] of track().cues.entries()){
    if(c.start>=total) continue
    const bar=document.createElement('div')
    bar.className='bar'+(i===track().selected?' active':'')
    bar.style.left=c.start/total*100+'%'
    bar.style.width=(Math.min(total,c.end)-c.start)/total*100+'%'
    bar.textContent=String(i+1).padStart(2,'0')+'  '
    const text=document.createElement('span')
    text.textContent=c.text
    bar.append(text)
    bar.title=c.text
    bar.onclick=()=>selectCue(i)
    $('markers').append(bar)
  }
}
function describe() {
  const c=cue()
  if(!c) return announce('Add a cue at the playhead or import WebVTT.')
  const overlap=track().cues.some(q=>c!==q && q.start<c.end && q.end>c.start)
  const beyond=loaded && c.end>duration()
  let hint=''
  if(project.demo && track().name==='Sundown.vtt' && c.id==='02' && $('target').value==='both' && !overlap && !beyond && !fail){
    if(c.start===3100 && c.end===5600)hint=' · Try +100 ms to start at 00:03.200.'
    if(c.start===3200 && c.end===5700)hint=' · Now 100 ms later. Download VTT to keep it.'
  }
  announce(((c.end-c.start)/1000).toFixed(3)+' s'+(overlap?' · Overlaps another cue':'')+(beyond?' · Ends after video':'')+(fail?' · Unsaved':'')+hint,overlap||beyond||!!fail)
}
function render() {
  const active=!!(project.video||track().cues.length||project.history.length)
  $('editor').hidden=!active
  $('welcome').hidden=active
  buttons()
  if(!active){window.scrollTo(0,0);return}
  $('movie').textContent=project.video || 'Open video'
  $('reconnect').hidden=loaded
  $('reconnect').textContent=project.video?'Reopen '+project.video:'Open video'
  $('play').disabled=$('speed').disabled=!loaded
  $('play').innerHTML=icon(film.paused?'M6 3 21 12 6 21Z':'M5 4H10V20H5ZM14 4H19V20H14Z')
  $('play').setAttribute('aria-label',film.paused?'Play':'Pause')
  const {cues,selected,name}=track()
  $('filename').textContent=name
  $('number').textContent=cues.length?'Cue '+(selected+1)+' / '+cues.length:'Cues'
  $('prev').disabled=!selected
  $('next').disabled=selected>=cues.length-1
  $('remove').disabled=$('fields').hidden=!cue()
  if(cue()){
    $('start').value=label(cue().start)
    $('end').value=label(cue().end)
    if($('caption').value!==cue().text)$('caption').value=cue().text
  }
  const fragment=document.createDocumentFragment()
  for(const [i,c] of cues.entries()){
    const button=document.createElement('button')
    button.className='row'
    button.setAttribute('aria-current',i===selected?'true':'false')
    const time=document.createElement('time')
    time.textContent=label(c.start)
    button.append(time,document.createTextNode(c.text||'Empty caption'))
    button.onclick=()=>selectCue(i,true)
    fragment.append(button)
  }
  $('rows').replaceChildren(fragment)
  if(matchMedia('(min-width:60.01rem)').matches) {
    const row=$('rows').children[selected]
    if(row)$('rows').scrollTop=row.offsetTop-$('rows').firstChild.offsetTop - ($('rows').clientHeight-row.offsetHeight)/2
  }
  delete $('subtitles').dataset.current
  timeline()
  clock()
  describe()
}
function commit(time=project.at) {
  render()
  seek(time)
  save()
}
function selectCue(i,fromList=false){
  if(!track().cues[i])return
  typing=false
  track().selected=i
  film.pause()
  commit(cue().start)
  if(fromList){
    if(matchMedia('(max-width:60rem)').matches)window.scrollTo(0,0)
    $('rows').children[i].focus({preventScroll:true})
  }
}
function adjust(target,amount,absolute=false){
  const c=cue()
  if(!c)return
  const edits=target==='all'?track().cues:[c]
  const changed=edits.map(item=>{
    const next={...item}
    for(const k of ['start','end'])if(target===k||target==='both'||target==='all')next[k]=absolute?amount:next[k]+amount
    return next
  })
  if(edits.every((old,i)=>old.start===changed[i].start && old.end===changed[i].end))return
  try { changed.forEach(VTT.check) }
  catch(e){render();announce(e.message,true);return}
  snapshot(target==='all'?'shift all cues':'timing change')
  edits.forEach((item,i)=>Object.assign(item,changed[i]))
  film.pause()
  commit(target==='end'?Math.max(c.start,c.end-1):c.start)
}
$('target').onchange=describe
$('earlier').onclick=()=>adjust($('target').value,-100)
$('later').onclick=()=>adjust($('target').value,100)
for(const k of ['start','end']){
  $(k).onchange=()=>{
    try {adjust(k,VTT.parseTime($(k).value),true)}
    catch(e){$(k).value=label(cue()[k]);announce(e.message,true)}
  }
  $(k).onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
  document.querySelector('[data-set='+k+']').onclick=()=>adjust(k,project.at,true)
}
$('caption').oninput=e=>{
  if(!typing)snapshot('caption edit')
  typing=true
  cue().text=e.target.value
  const row=$('rows').children[track().selected]
  row.lastChild.textContent=cue().text||'Empty caption'
  timeline();clock();buttons();save()
}
$('caption').onblur=()=>{typing=false}
$('prev').onclick=()=>selectCue(track().selected-1)
$('next').onclick=()=>selectCue(track().selected+1)
$('add').onclick=()=>{
  if(loaded && project.at>=duration())return announce('Move the playhead before the end of the video.',true)
  snapshot('add cue')
  const start=project.at
  const c={id:'',start,end:Math.min(start+2000,duration()||Infinity),text:'',settings:''}
  const after=track().cues.findIndex(item=>item.start>start)
  track().selected=after<0?track().cues.length:after
  track().cues.splice(track().selected,0,c)
  film.pause()
  commit()
  $('caption').focus()
}
$('remove').onclick=()=>{
  snapshot('delete cue')
  track().cues.splice(track().selected,1)
  track().selected=Math.max(0,Math.min(track().selected,track().cues.length-1))
  commit(cue()?.start||0)
}
$('undo').onclick=()=>{
  if(!project.history.length)return
  typing=false
  const last=project.history.pop()
  project.track=last.track
  commit(last.at)
  announce('Undid '+last.action+'.')
}
function toggle(){
  if(!loaded)return
  if(film.paused)film.play().catch(()=>announce('Press Play to start the video.',true))
  else film.pause()
}
$('play').onclick=film.onclick=toggle
film.onplay=()=>{render();cancelAnimationFrame(frame);sync()}
film.onpause=()=>{cancelAnimationFrame(frame);render();save()}
film.onloadedmetadata=()=>{loaded=true;render();seek(project.at)}
film.onerror=()=>{loaded=false;render();alertUser('Could not play this video. Open a file supported by your browser.')}
$('seek').oninput=e=>{
  seek(+e.target.value)
  const index=track().cues.findIndex(c=>project.at>=c.start&&project.at<c.end)
  if(index>=0 && index!==track().selected){track().selected=index;render()}
}
$('seek').onchange=save
$('speed').onclick=()=>{
  const speeds=[1,1.25,1.5,.5,.75]
  film.playbackRate=speeds[(speeds.indexOf(film.playbackRate)+1)%speeds.length]
  $('speed').textContent=film.playbackRate+'×'
}
document.addEventListener('keydown',e=>{
  if($('menu').open||$('editor').hidden||e.isComposing)return
  const editing=e.target.matches('input:not([type=range]),textarea')
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!editing){e.preventDefault();$('undo').click();return}
  if(editing||e.metaKey||e.ctrlKey||e.altKey)return
  const k=e.key.toLowerCase()
  if(k==='k'||(k===' '&&!e.target.matches('button,select')))toggle()
  else if(['[',']','{','}'].includes(k))adjust($('target').value,(k==='['||k==='{'?-1:1)*(e.shiftKey?10:100))
  else if(k==='p'||k==='n')selectCue(track().selected+(k==='p'?-1:1))
  else if(k==='i'||k==='o')adjust(k==='i'?'start':'end',project.at,true)
  else return
  e.preventDefault()
})
function download(body,mime,name){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([body],{type:mime}))
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('export').onclick=()=>{
  try{
    download(VTT.encode(track()),'text/vtt;charset=utf-8',track().name.replace(/\.vtt$/i,'')+'-timed.vtt')
    alertUser()
    if(project.demo && !$('message').classList.contains('warn')){
      const link=document.createElement('a')
      link.href='timing.html'
      link.textContent='Play your downloaded VTT with Sundown'
      $('message').replaceChildren(link)
    }
  }
  catch(e){alertUser(e.message)}
}
$('backup').onclick=()=>{
  download(JSON.stringify(project,null,2),'application/json','subtitle-project.json')
  $('menu').close()
}
function menu(keys){
  $('heading').textContent=keys?'Keyboard shortcuts':'Files'
  $('options').hidden=keys
  $('shortcuts').hidden=!keys
  $('menu').showModal()
}
$('files').onclick=()=>menu(false)
$('keys').onclick=()=>menu(true)
for (const button of document.querySelectorAll('[data-open]'))button.onclick=()=>{
  $('menu').close()
  $(button.dataset.open).click()
}
function media(file){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('subtitle-studio',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('film')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
      const db=req.result, tx=db.transaction('film',file===undefined?'readonly':'readwrite')
      const store=tx.objectStore('film')
      const request=file===undefined?store.get('current'):file?store.put(file,'current'):store.delete('current')
      tx.oncomplete=()=>{resolve(request.result);db.close()}
      tx.onabort=()=>{reject(tx.error);db.close()}
    }
  })
}
function attach(file){
  film.pause()
  loaded=false
  if(url)URL.revokeObjectURL(url)
  if(file){
    url=URL.createObjectURL(file)
    film.src=url
  } else if(project.demo)film.src='sundown.webm'
  else {film.removeAttribute('src');film.load()}
  $('speed').textContent='1×'
  render()
}
async function storeMedia(file){
  try {await media(file); if(fail.startsWith('Video')){fail='';alertUser()}}
  catch {if(file){fail='Video storage is full. Reopen the video after reload.';alertUser()}}
}
function replaceProject(next){
  if((track().cues.length||project.video||project.history.length)&&!confirm('Replace the current project? Choose Cancel to download it first from Files.'))return
  project=next
  $('target').value='both'
  fail='';alertUser()
  attach()
  window.scrollTo(0,0)
  save()
  storeMedia(null)
}
$('clear').onclick=()=>{$('menu').close();replaceProject(blank())}
async function openSundown(){
  $('menu').close()
  try{
    const vtt=await (await fetch('./sundown.vtt')).text()
    const sample=VTT.parse(vtt,'Sundown.vtt')
    sample.selected=1
    replaceProject({...blank(),track:sample,demo:true,video:'Sundown.webm',at:3100})
  }catch{alertUser('Open the demo over HTTPS or localhost, or use the sample files in Files.')}
}
document.querySelectorAll('[data-demo]').forEach(button=>button.onclick=event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  openSundown()
})
function restore(text){
  const p=JSON.parse(text)
  if(!Array.isArray(p.history)||!Number.isFinite(p.at)||typeof p.video!=='string')throw Error('Choose a Subtitle Studio project.')
  for(const item of [p,...p.history]){
    const t=item.track
    if(!Array.isArray(t.cues)||!Array.isArray(t.extras)||typeof t.header!=='string'||typeof t.name!=='string'||(t.cues.length&&!t.cues[t.selected]))throw Error('Choose a Subtitle Studio project.')
    for(const c of t.cues){VTT.check(c);if(typeof c.text!=='string')throw Error('Invalid caption text.')}
  }
  return p
}
for(const input of document.querySelectorAll('[type=file]'))input.onchange=async()=>{
  const [file]=input.files
  if(!file)return
  input.value=''
  alertUser()
  try{
    if(input.id==='video'){
      project.demo=false
      project.video=file.name
      attach(file)
      save()
      await storeMedia(file)
    } else if(input.id==='vtt'){
      const next=VTT.parse(await file.text(),file.name)
      snapshot('import WebVTT')
      project.track=next
      film.pause()
      commit(cue().start)
    } else replaceProject(restore(await file.text()))
  }catch(e){alertUser(input.id==='json'?'Choose a valid Subtitle Studio project JSON.':e.message)}
}
async function start(){
  try{const saved=localStorage.getItem(key);if(saved)project=restore(saved)}
  catch{alertUser('Open your saved project JSON from Files.')}
  render()
  if(project.demo)attach()
  else if(project.video){
    const name=project.video
    const file=await media().catch(()=>null)
    if(file?.name===name && project.video===name)attach(file)
  }
  const address=new URL(location.href)
  if(address.searchParams.get('demo')==='sundown'){
    address.searchParams.delete('demo')
    history.replaceState(null,'',address)
    await openSundown()
  }
}
start()
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
