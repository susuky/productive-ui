import {icon} from './symbols.js'
import {active, clock, exportCSV, inEvent, readFile, reseed, spot} from './meet.js'

const $ = id => document.getElementById(id)
const popup = $('popup')
const clean = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const storageKey = 'heat-sheet/riverside-2027'+location.pathname.replace(/index\.html$/,'')
const meet = await fetch('./meet.json').then(r=>r.json())
const csv = await fetch('./entries.csv').then(r=>r.text())
const start = () => readFile(csv,meet,false)
const date = new Date(meet.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})
const lanes = Array.from({length:meet.lanes},(_,i)=>i+1)
let state = {doc:start(),undo:[],redo:[]}
const narrow=matchMedia('(max-width:840px)')
let move=null, opener=null, editing=null, incoming=null, saved=true, noticeTimeout
const doc = () => state.doc
const event = () => meet.events.find(e=>e.id===doc().activeEvent)
const current = () => inEvent(doc().entries,event().id)
const getEntry = id => doc().entries.find(r=>r.entry_id===id)
const before = id => doc().originalEntries.find(r=>r.entry_id===id)
const draft = id => doc().drafts.find(d=>d.entry_id===id)
const occupant = (entries,h,l) => entries.find(r=>r.heat===h && r.lane===l && active(r))
const heatCount=rows=>Math.max(1,...rows.map(r=>r.heat||0), Math.ceil(rows.filter(active).length/lanes.length))
const slots=rows=>Array.from({length:heatCount(rows)},(_,i)=>i+1)
const racer = r=>r.name+' ('+r.swimmer_id+')'
const swimmer = r=>r.name+' · '+r.team+' · '+r.swimmer_id
const shownTime = r => r.seed_time || 'Unseeded'
const times = r => '<span class="time'+(!r.seed_time?' empty':'')+'">'+clean(shownTime(r))+'</span>'
const identity = r => '<span class="identity"><strong>'+clean(r.name)+'</strong><span class="meta">'+clean(r.team)+' <span class="id">· '+clean(r.swimmer_id)+'</span></span></span>'
const keyAttr = id=>' data-entry="'+clean(id)+'"'
const button = (act,text,symbol,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+attrs+'>'+(symbol?icon(symbol):'')+text+'</button>'
const entryButton = id => [...$('desk').querySelectorAll('button[data-entry]')].find(el=>el.dataset.entry===id)
function focusOn(el) {
  if(!el) return
  el.focus({preventScroll:true})
  const rect=el.getBoundingClientRect()
  const top=document.querySelector('.mast').offsetHeight+(move?$('moving').offsetHeight:0)+(narrow.matches && !move?50:0)
  if(rect.top<top || rect.bottom>innerHeight-12) el.scrollIntoView({block:'center'})
}
function notify(text) {
  clearTimeout(noticeTimeout)
  $('message').textContent=text
  noticeTimeout=setTimeout(()=>$('message').textContent='',4200)
}
function dismissNotice(){
  if($('message').textContent) $('message').textContent=''
}
window.addEventListener('pointerdown',dismissNotice,{passive:true})
window.addEventListener('wheel',dismissNotice,{passive:true})
function storageStatus(ok){
  saved=ok
  $('saved').innerHTML = ok ? icon('saved')+'Saved on device' : 'Not saved'
  for(const alert of [$('warning'),$('save-alert')]){
    if(!alert)continue
    alert.hidden=ok
    alert.innerHTML = ok?'':'<span>Storage unavailable. Changes are in this tab only.</span>'+button('retry','Retry')+button('json','Export meet')
  }
}
function save(){
  try {localStorage.setItem(storageKey,JSON.stringify(state)); storageStatus(true)}
  catch {storageStatus(false)}
}
try {
  const data=localStorage.getItem(storageKey)
  if(data) state=JSON.parse(data)
  save()
} catch { storageStatus(false) }

function close(focus) {
  const previous=opener
  popup.close()
  popup.replaceChildren()
  editing=null; incoming=null; opener=null
  if(focus!==false) focusOn(previous)
}
function modal(title,body,first,wide=false){
  if(!popup.open) opener=document.activeElement
  editing=null
  popup.className=wide?'wide':''
  popup.innerHTML='<div class="cap"><h2 id="dialog-title">'+clean(title)+'</h2>'+button('close','','close','quiet','aria-label="Close"')+'</div>'+
    '<div id="save-alert" role="alert" hidden></div>'+body
  if(!popup.open) popup.showModal()
  popup.scrollTop=0
  storageStatus(saved)
  if(first) popup.querySelector(first)?.focus({preventScroll:true})
}
popup.addEventListener('cancel',ev=>{ev.preventDefault(); close()})
popup.addEventListener('click',ev=>{
  if(ev.target!==popup) return
  const r=popup.getBoundingClientRect()
  if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom) close()
})
function transaction(next,label,target=null,replace=false){
  const old=doc()
  if(!replace && JSON.stringify(old.entries)===JSON.stringify(next.entries)){
    state.doc=next
  }else{
    state.undo.push({doc:old,label,target,replace})
    state.redo=[]
    state.doc=next
  }
  finish(target,label)
}
function finish(target,label){
  if(popup.open) close(false)
  move=null
  save()
  render()
  const control=entryButton(target)
  focusOn(control||$('events').querySelector('[aria-current]'))
  if(control) {
    control.classList.add('changed')
    setTimeout(()=>control.classList.remove('changed'),2000)
  }
  notify(label)
}
function historyStep(direction){
  const item=state[direction].pop()
  if(!item)return
  const undo=direction==='undo'
  const other=undo?'redo':'undo'
  state[other].push({...item,doc:doc()})
  if(!item.replace) item.doc.drafts=doc().drafts
  state.doc=item.doc
  finish(item.target,(undo?'Undid · ':'Redid · ')+item.label)
}
function historyButtons(){
  for(const key of ['undo','redo']){
    const name=key==='undo'?'Undo':'Redo'
    const item=state[key].at(-1)
    $(key).disabled=!item
    $(key).title=item?name+' '+item.label:'Nothing to '+key
    $(key).setAttribute('aria-label',item?name+' '+item.label:name)
    $(key).innerHTML=icon(key)+(key==='undo'?'<span class="long">Undo</span>':'')
  }
}
function chooseEvent(id){
  if(!meet.events.some(e=>e.id===id))return
  move=null;doc().activeEvent=id
  save();render();focusOn($('events').querySelector('[aria-current]'))
}
function laneRow(rows,h,l) {
  const record=occupant(rows,h,l)
  const scratch=rows.find(r=>!active(r)&&r.heat===h&&r.lane===l)
  const r=record||scratch
  const target=move?.id&&move.id===r?.entry_id
  const action=move?.id?target?'Selected':record?'Swap with':'Move to':move?'Choose':r?'Edit':'Fill'
  const blocked=move && !move.id && !record
  const attrs='data-heat="'+h+'" data-lane="'+l+'" '+(r?keyAttr(r.entry_id):'')+' '+(blocked?'disabled':'')
  const number='<span class="sr">'+action+' Heat '+h+' · Lane </span><span class="block"><span>'+l+'</span></span>'
  const entry=record?identity(record):scratch?
    '<span class="identity"><strong>Vacant · Scratch</strong><span class="meta">'+clean(swimmer(scratch))+'</span></span>':
    '<span class="identity"><strong>Vacant</strong></span>'
  const seed=r?'<span class="clock">'+times(r)+(draft(r.entry_id)?'<span class="draft">Draft</span>':'')+'</span>':'<span></span>'
  const symbol=target?'saved':move?'swap':r?'edit':'plus'
  return button('lane',number+'<span class="line">'+entry+seed+'</span>'+icon(symbol),null,
    'lane'+(record?'':scratch?' scratched':' vacant')+(target?' selected':''),attrs)
}
function heat(rows,h){
  const count=rows.filter(r=>r.heat===h&&active(r)).length
  const caption=count+' of '+lanes.length+' lanes'
  return '<section class="heat" aria-label="Heat '+h+'"><div class="heat-top"><h2>Heat '+h+'</h2><span class="watermark" aria-hidden="true"></span><span class="race">'+clean(event().name)+'</span><span class="occupied">'+caption+'</span></div>'+
    '<div class="lane-labels" aria-hidden="true"><span class="lanehead">Lane</span><span>Swimmer</span><span>Seed time</span></div>'+
    '<div class="pool">'+lanes.map(l=>laneRow(rows,h,l)).join('')+'</div></section>'
}
// On a short phone, keep the event with its heat when the event switcher scrolls away.
function pinnedHeat(){
  if(!narrow.matches || move) return
  const edge=document.querySelector('.mast').getBoundingClientRect().bottom
  for(const box of document.querySelectorAll('.heat')){
    const rect=box.getBoundingClientRect()
    box.classList.toggle('pinned',rect.top<edge && rect.bottom>edge)
  }
}
window.addEventListener('scroll',pinnedHeat,{passive:true})
window.addEventListener('resize',pinnedHeat)
function drawRows(){
  const rows=current()
  const scratches=rows.filter(r=>!active(r)), waiting=rows.filter(r=>active(r)&&!r.heat)
  $('moving').hidden=!move
  if(move){
    const source=getEntry(move.id)
    $('moving').innerHTML='<span>'+(source?'<b>'+clean(swimmer(source))+'</b> · '+spot(source)+'<br>Choose a lane to move or swap.':'Choose a swimmer to move or swap.')+'</span>'+button('cancelMove','Cancel')
  }
  $('move').setAttribute('aria-pressed',String(!!move))
  $('sheets').innerHTML=slots(rows).map(h=>heat(rows,h)).join('')
  requestAnimationFrame(pinnedHeat)
  $('extras').innerHTML=[[waiting,'Unassigned'],[scratches,'Scratches']].map(([list,heading])=>
    list.length?'<section class="extra"><h2>'+heading+' ('+list.length+')</h2>'+list.map(r=>
      button('extra',identity(r)+'<span>'+spot(r)+'</span>'+times(r)+icon('tick'),null,'mini',keyAttr(r.entry_id))).join('')+'</section>':'').join('')
}
function render(){
  historyButtons()
  $('title').textContent=meet.name
  $('details').innerHTML=icon('date')+date+'<span class="dot">·</span>'+meet.lanes+' lanes'
  $('roster').innerHTML=icon('people')+'<span>'+doc().entries.length+' entries</span>'
  $('files').innerHTML=icon('folder')+'<span><span class="full">Meet </span>files</span>'
  $('print').innerHTML=icon('printer')+'<span>Print<span class="full"> all heats</span></span>'
  $('move').innerHTML=icon('swap')+'<span class="long">Move / swap</span>'
  $('seed').innerHTML=icon('seed')+'<span class="long">Reseed</span>'
  $('events').innerHTML=meet.events.map(e=>button('event',clean(e.name)+'<span class="count">'+inEvent(doc().entries,e.id).filter(active).length+'</span>',null,'event','data-id="'+clean(e.id)+'" '+(event().id===e.id?'aria-current="true"':''))).join('')
  drawRows();printable()
}
function edit(id) {
  const r=getEntry(id)
  if(!r) return
  if(event().id!==r.event_id){doc().activeEvent=r.event_id;save();render()}
  move=null;drawRows()
  const old=before(id)
  const temp=draft(id)
  const sub=event().name+' · '+spot(r)
  const scratchAction=active(r)?button('scratch','Scratch','scratch','danger'):button('restore','Reinstate','undo','')
  const moving=active(r)?button('moveEntry',r.heat?'Move / swap':'Assign lane','swap'):''
  const stateLine=active(r)?'':'<strong class="red">Scratched · </strong>'
  const held=!active(r)&&r.heat&&occupant(current(),r.heat,r.lane)
  const restoreInfo=held?'<p>Reinstating returns this swimmer to Unassigned. '+clean(held.name)+' now occupies the lane.</p>':''
  modal(r.name,'<div class="pad topinfo"><div>'+clean(r.team)+' · '+clean(r.swimmer_id)+'</div><div>'+stateLine+clean(sub)+'</div></div>'+
    '<form id="edit" class="pad"><div class="labelrow"><label for="time">Seed time</label><span>'+(temp?'Saved '+clean(shownTime(r))+' · ':'')+'Original '+clean(shownTime(old))+'</span></div>'+
    '<input type="text" id="time" autocapitalize="off" autocomplete="off" spellcheck="false" aria-describedby="hint error" value="'+clean(temp?.seed_time??r.seed_time)+'" placeholder="mm:ss.hh">'+
    '<div id="hint">mm:ss.hh · Leave blank for unseeded.</div><p id="error" role="alert" hidden></p>'+
    '<div class="row end">'+button('discard','Cancel')+'<button class="primary" type="submit">Save time</button></div></form>'+
    '<div class="pad border">'+restoreInfo+'<div class="row split">'+moving+scratchAction+'</div></div>','#time')
  editing=id
  opener=entryButton(id)
  $('time').select()
  $('time').addEventListener('input',()=>{
    const v=$('time').value
    doc().drafts=doc().drafts.filter(t=>t.entry_id!==id)
    if(v!==r.seed_time) doc().drafts.push({entry_id:id,seed_time:v})
    $('time').removeAttribute('aria-invalid')
    $('error').hidden=true
    save()
    drawRows();opener=entryButton(id)
  })
  $('edit').addEventListener('submit',ev=>{
    ev.preventDefault()
    const value=$('time').value.trim()
    if(!clock.test(value)){
      $('error').textContent='Enter a time such as 00:32.40. Seconds run from 00 to 59.'
      $('error').hidden=false;$('time').setAttribute('aria-invalid','true');$('time').focus()
      return
    }
    const next=structuredClone(doc())
    next.drafts=next.drafts.filter(t=>t.entry_id!==id)
    next.entries.find(item=>item.entry_id===id).seed_time=value
    transaction(next,racer(r)+' · '+shownTime(r)+' → '+(value||'Unseeded'),id)
  })
}
function scratch(id,remove){
  const next=structuredClone(doc())
  const r=next.entries.find(x=>x.entry_id===id)
  r.status=remove?'scratched':'entered'
  if(!remove && (!r.heat || occupant(current(),r.heat,r.lane))) r.heat=r.lane=null
  transaction(next,(remove?'Scratched ':'Reinstated ')+swimmer(r)+' · '+spot(r),id)
}
function startMove(id=null){
  if(popup.open)close(false)
  move={id}
  drawRows()
  focusOn(id?entryButton(id)||$('move'):$('move'))
}
function endMove(){
  const id=move?.id
  move=null;drawRows()
  focusOn(entryButton(id)||$('move'))
}
function previewMove(id,h,l){
  const r=getEntry(id), other=occupant(current(),h,l)
  if(other?.entry_id===id){endMove();return}
  const dest='Heat '+h+' · Lane '+l
  const label=other?'Swap lanes':'Move swimmer'
  const pair=(r,from,to)=>'<div class="pair">'+identity(r)+'<span>'+from+' → <b>'+to+'</b></span></div>'
  modal(label,'<div class="pad"><b>'+clean(event().name)+'</b>'+pair(r,spot(r),dest)+(other?pair(other,dest,spot(r)):'')+
    '<div class="row end">'+button('cancelMove','Cancel')+button('confirmMove',label,'swap','primary')+'</div></div>','[data-act="confirmMove"]')
  popup.querySelector('[data-act="confirmMove"]').onclick=()=>{
    const next=structuredClone(doc())
    for(const x of next.entries) {
      if(x.entry_id===id){x.heat=h;x.lane=l}
      if(x.entry_id===other?.entry_id){x.heat=r.heat;x.lane=r.lane}
    }
    transaction(next,other?'Swapped '+racer(r)+' and '+racer(other):racer(r)+' → '+dest,id)
  }
}
function fill(h,l){
  const rows=current().filter(active)
  modal('Fill lane '+l,'<div class="pad"><p>'+clean(event().name)+' · Heat '+h+'</p>'+
    (rows.length?rows.map(r=>button('fillFrom',identity(r)+'<span>'+spot(r)+'</span>',null,'mini',keyAttr(r.entry_id))).join(''):'<p>Reinstate a swimmer to fill this lane.</p>')+'</div>')
  popup.querySelectorAll('[data-act="fillFrom"]').forEach(b=>b.onclick=()=>previewMove(b.dataset.entry,h,l))
}
function seed(){
  const next=structuredClone(doc())
  reseed(next.entries,event().id,meet.lane_priority)
  const changed=inEvent(next.entries,event().id).filter(r=>spot(r)!==spot(getEntry(r.entry_id)))
  modal('Reseed '+event().name+'?', '<div class="pad"><p>Place '+current().filter(active).length+' entered swimmers by saved time, fastest in the last heat. Lane order is '+meet.lane_priority.join(', ')+'.</p>'+
    '<p><b>'+changed.length+' placements change.</b> Manual moves in this event will be reset. Scratches stay on record.</p>'+
    (changed.length?'<details><summary>Review changes</summary>'+changed.map(r=>'<div class="pair">'+identity(r)+'<span>'+spot(getEntry(r.entry_id))+' → '+spot(r)+'</span></div>').join('')+'</details>':'')+
    '<div class="row end">'+button('close','Cancel')+button('reseed','Reseed event','seed','primary')+'</div></div>','[data-act="close"]')
  popup.querySelector('[data-act="reseed"]').onclick=()=>transaction(next,'Reseeded '+event().name)
}
function roster(){
  const list=meet.events.map(e=>{
    const entries=inEvent(doc().entries,e.id)
    return '<h3>'+clean(e.name)+' · '+entries.length+'</h3><div class="columns"><span>Swimmer</span><span>Original</span><span>Current</span></div>'+
      entries.map(r=>button('edit',identity(r)+'<span>'+clean(shownTime(before(r.entry_id)))+'</span><span>'+clean(shownTime(r))+'<small>'+(!active(r)?'Scratched':spot(r))+'</small></span>',null,'mini columns',keyAttr(r.entry_id))).join('')
  }).join('')
  modal('Meet entries','<div class="pad roster">'+list+'</div>',null,true)
}
function files(){
  const draftCount=doc().drafts.length
  const fileItem=(act,title,desc,symbol)=>button(act,icon(symbol)+'<span><b>'+title+'</b><small>'+desc+'</small></span>'+icon('tick'),null,'file')
  modal('Meet files','<div class="pad"><p>'+clean(meet.name)+' · All events</p>'+
    fileItem('json','Export meet (.json)','Continue on another device with entries, lane assignments and scratches.'+(draftCount?' Includes '+draftCount+' time draft'+(draftCount===1?'':'s')+'.':''),'download')+
    fileItem('csv','Export CSV','All entries with original and saved times, heat, lane and status.','download')+
    fileItem('import','Import meet or entries','Open a Heat Sheet JSON or entries CSV.','upload')+
    '<input type="file" id="pick" accept=".json,.csv,application/json,text/csv" hidden><div id="fileError" role="alert" hidden></div></div>')
  const input=$('pick')
  input.onchange=async()=>{
    const file=input.files[0]
    if(!file)return
    try{
      const source=await file.text()
      if(!$('pick') || $('pick')!==input)return
      incoming=readFile(source,meet,!file.name.toLowerCase().endsWith('.csv'))
      const status=incoming.entries.filter(r=>!active(r)).length
      modal('Import meet?', '<div class="pad"><p>'+clean(file.name)+'</p><b>'+incoming.entries.length+' entries · '+status+' scratched · '+incoming.drafts.length+' drafts</b>'+
        '<p>This replaces all events on this device. You can undo the import.</p>'+
        '<div class="row end">'+button('files','Cancel')+button('confirmImport','Import meet','upload','primary')+'</div></div>','[data-act="files"]')
    } catch(error){
      if($('pick')!==input)return
      $('fileError').textContent=error.message
      $('fileError').hidden=false
      input.value=''
    }
  }
}
function download(type){
  const json=type==='json'
  const file=new Blob([json?JSON.stringify(doc(),null,2):exportCSV(doc())],{type:json?'application/json':'text/csv;charset=utf-8'})
  const a=document.createElement('a')
  a.download='Riverside-'+meet.date+(json?'-meet.json':'-entries.csv')
  a.href=URL.createObjectURL(file)
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  if(!editing && popup.open) close()
}
function printable(){
  function row(l,r,status=''){
    return '<tr class="'+(status.includes('Scratched')?'out':'')+'"><td>'+l+'</td><td>'+(r?clean(r.name):'Vacant')+'</td><td>'+clean(r?.swimmer_id)+'</td><td>'+clean(r?.team)+'</td><td>'+(r?clean(shownTime(r)):'')+'</td><td>'+status+'</td></tr>'
  }
  function table(title,content){
    return '<section><h3>'+title+'</h3><table><colgroup><col style="width:8%"><col style="width:21%"><col style="width:10%"><col style="width:22%"><col style="width:16%"><col style="width:23%"></colgroup><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>'+content+'</tbody></table></section>'
  }
  $('paper').innerHTML=meet.events.map(e=>{
    const rows=inEvent(doc().entries,e.id)
    const other=rows.filter(r=>!r.heat)
    return '<article><div class="head">'+clean(meet.name)+' · '+date+'</div><h2>'+clean(e.name)+'</h2>'+
      slots(rows).map(h=>table('Heat '+h, lanes.map(l=>{
        const record=occupant(rows,h,l)
        const dropped=rows.filter(r=>r.heat===h&&r.lane===l&&!active(r))
        return (record||!dropped.length?row(l,record):'')+dropped.map(r=>row(l,r,record?'Scratched':'Scratched · Vacant')).join('')
      }).join(''))).join('')+
      (other.length?table('Unassigned',other.map(r=>row('—',r,active(r)?'Unassigned':'Scratched')).join('')):'')+'</article>'
  }).join('')
}
window.addEventListener('beforeprint',printable)
document.addEventListener('click', ev=>{
  const b=ev.target.closest('button[data-act]')
  if(!b)return
  $('message').textContent=''
  const {act,entry,id,heat,lane}=b.dataset
  switch(act){
    case 'event': chooseEvent(id); break
    case 'lane':
      if(move?.id) previewMove(move.id,+heat,+lane)
      else if(move) startMove(entry)
      else if(entry) edit(entry)
      else fill(+heat,+lane)
      break
    case 'extra':case 'edit':edit(entry);break
    case 'move': move?endMove():startMove();break
    case 'cancelMove':if(popup.open)close(false);endMove();break
    case 'moveEntry': startMove(editing);break
    case 'scratch': case 'restore':scratch(editing,act==='scratch');break
    case 'discard':
      doc().drafts=doc().drafts.filter(d=>d.entry_id!==editing)
      save();drawRows();opener=entryButton(editing);close();break
    case 'close':close();break
    case 'seed':seed();break
    case 'undo':case 'redo':historyStep(act);break
    case 'files':files();break
    case 'roster':roster();break
    case 'print':window.print();break
    case 'json':case 'csv':download(act);break
    case 'import':$('pick').click();break
    case 'confirmImport':transaction(incoming,'Imported meet',null,true);break
    case 'retry':save();break
  }
})
document.addEventListener('keydown',ev=>{
  if(popup.open || ev.isComposing || ev.target.matches('input,textarea,[contenteditable]'))return
  if(move && ev.key==='Escape'){endMove();return}
  if((ev.ctrlKey||ev.metaKey)&&!ev.altKey){
    const key=ev.key.toLowerCase()
    if(key==='z'||key==='y'){
      ev.preventDefault()
      historyStep(key==='y'||ev.shiftKey?'redo':'undo')
    }
  }
})
render()
