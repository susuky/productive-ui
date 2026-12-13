import {meet,originalEntries,key,byId,slot,racing,fromEvent,countHeats,seedTime,seed,newMeet,scratch,move,record,rewind,readMeet,csvText} from './model.js'
import {icon} from './icons.js'

const $=id=>document.getElementById(id)
const escapeText=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const label=r=>r.name+' · '+r.team+' · '+r.swimmer_id
const position=r=>r.heat?'Heat '+r.heat+' · Lane '+r.lane:'Former heat '+r.prior_heat+' · Lane '+r.prior_lane
const time=t=>t||'Unseeded'
const day=new Date(meet.date+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})
const event=()=>meet.events.find(e=>e.id===state.eventId)
const rows=()=>fromEvent(state,state.eventId)
const ids=Array.from({length:meet.lanes},(_,i)=>i+1)
const range=n=>Array.from({length:n},(_,i)=>i+1)
const draft=r=>Object.hasOwn(state.drafts,r.entry_id)
const modal=$('modal')
let state, invalidLocal=false, timer, opener, saved=true
try{
  const raw=localStorage.getItem(key)
  state=raw?readMeet(raw):newMeet()
}catch{
  state=newMeet()
  invalidLocal=true
}
function status(){
  const text=saved?'Saved on this device':'Not saved'
  $('save').innerHTML=(saved?icon('saved',18):'')+text
  $('savemini').textContent=saved?'Saved locally':'Not saved'
  const w=$('warning')
  w.hidden=saved
  w.innerHTML=saved?'':'<span>'+(invalidLocal?'Could not read this device’s meet. The original entries are open.':'Local save failed. Export a meet file to keep your work.')+'</span><button id="retry">'+(invalidLocal?'Save this meet':'Retry save')+'</button>'
  if(!saved)$('retry').onclick=()=>{invalidLocal=false;persist()}
  if($('draftStatus'))$('draftStatus').textContent=saved?'Draft saved on this device':'Draft not saved on this device'
}
function persist(){
  try{
    if(invalidLocal)throw new Error()
    localStorage.setItem(key,JSON.stringify(state))
    saved=true
  }catch{saved=false}
  status()
}
function tell(message){
  clearTimeout(timer)
  $('notice').textContent=message
  if(message)timer=setTimeout(()=>{$('notice').textContent=''},2000)
}
document.addEventListener('pointerdown',()=>tell(''))
function focusItem(id,mode='edit'){
  const el=$(mode+'-'+id)||$('edit-'+id)||$(id)
  if(!el)return
  el.focus({preventScroll:true})
  const rect=el.getBoundingClientRect()
  if(rect.top<$('tools').getBoundingClientRect().bottom||rect.bottom>innerHeight-42)el.scrollIntoView({block:'center'})
}
function show(body,focusId){
  tell('')
  if(!modal.open)opener=document.activeElement
  modal.className=''
  modal.innerHTML=body
  if(!modal.open)modal.showModal()
  if(focusId)$(focusId).focus({preventScroll:true})
  modal.scrollTop=0
}
function close(){
  if(state.editor){state.editor=null;persist()}
  modal.close()
  modal.innerHTML=''
  if(opener?.isConnected)opener.focus({preventScroll:true})
  else if(opener?.id)$(opener.id)?.focus({preventScroll:true})
}
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
modal.addEventListener('click',e=>{
  if(e.target.closest('[data-close]'))close()
  else if(e.target===modal){
    const r=modal.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
  }
})
const head=(title,eyebrow='')=>'<div class="dialoghead"><div>'+(eyebrow?'<div class="kicker">'+eyebrow+'</div>':'')+'<h2 id="title">'+title+'</h2></div><button class="close" data-close aria-label="Close">'+icon('close',22)+'</button></div>'
const cancel='<button data-close type="button" class="secondary">Cancel</button>'
const action=(id,t,style='primary')=>'<button class="'+style+'" id="'+id+'">'+t+'</button>'
const identify=r=>'<p class="identity"><strong>'+r.name+'</strong> · '+r.team+' · '+r.swimmer_id+'</p>'
const changeFocus=(id,mode)=>{render();if(id)focusItem(id,mode)}
function commit(id,description,fn,mode='edit'){
  const changed=record(state,id,description,fn)
  state.editor=null
  if(modal.open)close()
  persist()
  changeFocus(id||'seed',mode)
  tell(changed?description:'No changes')
}
function history(undo){
  const a=rewind(state,undo)
  if(!a)return
  persist()
  changeFocus(a.id||'seed')
  tell((undo?'Undid · ':'Redid · ')+a.label)
}
document.addEventListener('keydown',e=>{
  if(modal.open||e.isComposing||!(e.ctrlKey||e.metaKey)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
  const k=e.key.toLowerCase()
  if(k==='z'||k==='y'){e.preventDefault();history(k==='z'&&!e.shiftKey)}
})
$('undo').onclick=()=>history(true)
$('redo').onclick=()=>history(false)
$('date').innerHTML=icon('calendar',18)+day+'<i></i>'+icon('pool',19)+'6 lanes'
$('export').innerHTML='<span class="desk">'+icon('download',18)+'Export</span><span class="phone">'+icon('folder',22)+'</span>'
$('import').innerHTML=icon('upload',18)+'Import'
$('print').innerHTML=icon('print',19)+'<span class="desk">Print sheets</span>'
$('seed').innerHTML=icon('reseed',19)+'<span>Reseed</span>'
$('event').innerHTML=meet.events.map(e=>'<option value="'+e.id+'">'+e.name+'</option>').join('')
$('choose').insertAdjacentHTML('beforeend',icon('down',18))
$('events').innerHTML=meet.events.map(e=>'<button id="tab-'+e.id+'" data-event="'+e.id+'">'+e.name+'<span></span></button>').join('')
function selectEvent(id){
  if(id===state.eventId)return
  state.eventId=id
  tell('')
  persist()
  render()
  scrollTo(0,0)
}
$('events').onclick=e=>{const b=e.target.closest('button');if(b)selectEvent(b.dataset.event)}
$('event').onchange=e=>selectEvent(e.target.value)

function lane(r,n){
  const tag='<div class="number" aria-label="Lane '+n+'"><span>'+n+'</span></div>'
  if(!r)return '<div class="lane vacant">'+tag+'<span>Vacant</span></div>'
  const id=r.entry_id, out=!racing(r)
  const person='<span class="person"><strong>'+r.name+'</strong><span>'+r.team+'<em>·</em>'+r.swimmer_id+'</span></span>'
  const mark=draft(r)?'<small class="draft">Draft</small>':''
  const edited=r.seed_time!==byId(originalEntries,id).seed_time
  const clock='<span class="clock'+(!r.seed_time?' empty':'')+'">'+(out?'<b>Vacant</b>':'')+time(r.seed_time)+(edited?'<i aria-label="Corrected"></i>':'')+mark+'</span>'
  const edit='<button class="edit" id="edit-'+id+'" data-edit="'+id+'" title="Edit seed time"><span class="sr">Edit seed time for </span>'+person+clock+'<span class="sr"> '+position(r)+(out?', scratched':'')+'</span></button>'
  const controls=out?'<button class="restore" data-restore="'+id+'" id="restore-'+id+'">Restore</button>':
    '<button class="move" title="Move or swap lanes" id="move-'+id+'" data-move="'+id+'" aria-label="Move or swap '+label(r)+' from '+position(r)+'">'+icon('move')+'</button>'+
    '<button class="scratch" title="Scratch swimmer" id="scratch-'+id+'" data-scratch="'+id+'" aria-label="Scratch '+label(r)+' from '+position(r)+'">'+icon('scratch')+'</button>'
  return '<div class="lane'+(out?' out':'')+'">'+tag+edit+controls+'</div>'
}
function render(){
  const list=rows()
  $('event').value=state.eventId
  for(const e of meet.events){
    const b=$('tab-'+e.id)
    b.setAttribute('aria-pressed',String(state.eventId===e.id))
    b.querySelector('span').textContent=fromEvent(state,e.id).filter(racing).length
  }
  const h=state.history[state.eventId]
  for(const [name,stack] of [['undo',h.past],['redo',h.future]]){
    const b=$(name),t=name==='undo'?'Undo':'Redo'
    b.disabled=!stack.length
    const title=t+(stack.length?' · '+stack.at(-1).label:'')
    b.title=title
    b.setAttribute('aria-label',title)
    b.innerHTML=icon(name)+(name==='undo'?'<span>Undo</span>':'')
  }
  $('seed').title='Reseed '+event().name
  $('seed').setAttribute('aria-label',$('seed').title)
  const heatHtml=range(countHeats(list)).map(n=>{
    const racers=list.filter(r=>r.heat===n&&racing(r)).length
    return '<section class="heat" aria-labelledby="h-'+n+'"><div class="surface"><h2 id="h-'+n+'">Heat '+n+'</h2><div class="capacity"><span>'+racers+' swimming</span><div aria-hidden="true">'+ids.map(l=>'<i class="'+(racing(slot(list,n,l))?'filled':'')+'"></i>').join('')+'</div></div></div>'+
      '<div class="legend"><span>Lane</span><span>Swimmer</span><span>Seed time</span><span>Swap</span><span>Scratch</span></div>'+
      ids.map(l=>lane(slot(list,n,l),l)).join('')+'</section>'
  })
  const out=list.filter(r=>!racing(r))
  const scratchedEntry=r=>{
    const id=r.entry_id
    const edit='<button class="withdrawnEdit" '+(!r.heat?'id="edit-'+id+'"':'')+' data-edit="'+id+'"><span><span class="sr">Edit seed time for </span><strong>'+label(r)+'</strong><small>Formerly heat '+r.prior_heat+', lane '+r.prior_lane+' · '+time(r.seed_time)+(draft(r)?' · Draft':'')+'</small></span>'+icon('edit',16)+'</button>'
    return '<div class="withdrawn">'+edit+'<button class="secondary" data-restore="'+id+'">Restore</button></div>'
  }
  $('sheet').innerHTML='<div class="heats">'+heatHtml.join('')+'</div>'+
    (out.length?'<section class="scratches"><h2>Scratches · '+out.length+'</h2>'+out.map(scratchedEntry).join('')+'</section>':'')
  renderPaper()
}
$('sheet').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {edit,move,scratch,restore}=b.dataset
  const r=byId(rows(),edit||move||scratch||restore)
  if(edit)editTime(r)
  if(move)chooseLane(r)
  if(scratch)withdraw(r)
  if(restore)restoreSwimmer(r)
}
function editTime(r){
  const id=r.entry_id
  state.editor=id
  persist()
  const original=byId(originalEntries,id).seed_time
  show(head(r.name,event().name+' · '+position(r))+
    '<div class="inside"><p class="identity">'+r.team+' · '+r.swimmer_id+(racing(r)?'':' · Scratched')+'</p>'+
    '<form id="timeForm"><div class="inputLabel"><label for="time">Seed time</label><span>Original · '+time(original)+'</span></div>'+
    '<div class="inputRow"><input id="time" aria-describedby="timeHelp invalid" type="text" autocomplete="off" placeholder="mm:ss.hh" spellcheck="false" enterkeyhint="done"><button type="button" class="clear" id="clear" aria-label="Clear time to unseeded">'+icon('close',18)+'</button></div>'+
    '<div class="help" id="timeHelp">Use mm:ss.hh or six digits. Leave blank for unseeded.</div><div class="error" role="alert" id="invalid"></div>'+
    '<div class="bottom"><button class="secondary" id="discard" type="button">Cancel</button>'+action('saveTime','Save time')+'</div>'+
    '<div id="draftStatus" class="help"></div></form>'+
    (racing(r)?'<div class="other"><button id="alsoMove">'+icon('move',18)+'Move or swap</button><button class="dangerText" id="alsoScratch">'+icon('scratch',18)+'Scratch</button></div>':'')+'</div>','time')
  const input=$('time')
  input.value=draft(r)?state.drafts[id]:r.seed_time
  if(!draft(r))input.select()
  else input.setSelectionRange(input.value.length,input.value.length)
  function mark(){
    const pending=draft(r)
    $('discard').textContent=pending?'Discard draft':'Cancel'
    $('draftStatus').hidden=!pending
    if(pending)$('draftStatus').textContent=saved?'Draft saved on this device':'Draft not saved on this device'
  }
  mark()
  input.oninput=()=>{
    if(input.value===r.seed_time)delete state.drafts[id]
    else state.drafts[id]=input.value
    $('invalid').textContent=''
    input.removeAttribute('aria-invalid')
    persist()
    mark()
    render()
  }
  $('clear').onclick=()=>{input.value='';input.oninput();input.focus()}
  $('discard').onclick=()=>{
    delete state.drafts[id]
    close()
    changeFocus(id)
  }
  $('timeForm').onsubmit=e=>{
    e.preventDefault()
    const value=seedTime(input.value)
    if(value===null){
      $('invalid').textContent='Enter a time like 00:32.40 with seconds from 00 to 59.'
      input.setAttribute('aria-invalid','true')
      input.focus()
      return
    }
    delete state.drafts[id]
    commit(id,r.name+' · '+time(value)+' · '+position(r),(_,item)=>item.seed_time=value)
  }
  if(racing(r)){
    $('alsoMove').onclick=()=>{close();chooseLane(r)}
    $('alsoScratch').onclick=()=>{close();withdraw(r)}
  }
}
function withdraw(r){
  show(head('Scratch '+r.name+'?',event().name+' · '+position(r))+
    '<div class="inside"><p class="identity">'+r.team+' · '+r.swimmer_id+' · '+time(r.seed_time)+'</p><p>Lane '+r.lane+' will be vacant. The original entry stays in Scratches.</p><div class="bottom">'+cancel+action('confirm','Scratch swimmer','danger')+'</div></div>')
  $('confirm').onclick=()=>commit(r.entry_id,'Scratched '+r.name+' · '+r.team,(_,item)=>scratch(item),'restore')
}
function restoreSwimmer(r){
  if(!r.heat){chooseLane(r);return}
  commit(r.entry_id,'Restored '+r.name+' · '+position(r),(all,item)=>move(all,item,item.heat,item.lane))
}
function chooseLane(r){
  const restore=!racing(r), list=rows()
  const n=Math.max(countHeats(list),Math.ceil((list.filter(racing).length+(restore?1:0))/meet.lanes))
  const grids=range(n).map(h=>'<section><h3>Heat '+h+'</h3>'+ids.map(l=>{
    const x=slot(list,h,l), occupied=racing(x), fixed=x===r||restore&&occupied
    return '<button type="button" data-h="'+h+'" data-l="'+l+'" aria-pressed="false" '+(fixed?'disabled':'')+'><span class="sr">Heat '+h+', lane </span><i>'+l+'</i><span>'+(occupied?x.name+'<small>'+x.team+'·'+x.swimmer_id+'</small>':'Vacant')+'</span></button>'
  }).join('')+'</section>').join('')
  show(head(restore?'Restore swimmer':'Move or swap',event().name+(restore?'':' · '+position(r)))+
    '<div class="inside pickHeader">'+identify(r)+'</div><div class="targets">'+grids+'</div>'+
    '<div class="pickFooter"><div id="summary" role="status">'+(restore?'Choose a vacant lane.':'Choose a lane to move or swap.')+'</div><div class="bottom">'+cancel+'<button class="primary" id="moveIt" disabled>'+(restore?'Restore':'Move')+'</button></div></div>')
  modal.className='picker'
  let destination
  modal.querySelector('.targets').onclick=e=>{
    const button=e.target.closest('button')
    if(!button||button.disabled)return
    if(destination)destination.setAttribute('aria-pressed','false')
    destination=button
    button.setAttribute('aria-pressed','true')
    const x=slot(list,+button.dataset.h,+button.dataset.l)
    $('moveIt').disabled=false
    $('moveIt').textContent=racing(x)?'Swap lanes':restore?'Restore':'Move swimmer'
    $('summary').textContent=(racing(x)?'Swap with '+x.name+' · '+x.swimmer_id:'Vacant lane')+' · H'+button.dataset.h+' L'+button.dataset.l
  }
  $('moveIt').onclick=()=>{
    const h=+destination.dataset.h,l=+destination.dataset.l,other=slot(list,h,l)
    const description=(racing(other)?'Swapped '+r.name+' & '+other.name:(restore?'Restored ':'Moved ')+r.name)+' · H'+h+' L'+l
    commit(r.entry_id,description,(all,item)=>move(all,item,h,l),'move')
  }
}
$('seed').onclick=()=>{
  const next=structuredClone(rows())
  seed(next)
  const changed=next.filter(x=>racing(x)&&position(x)!==position(byId(rows(),x.entry_id)))
  const pending=next.filter(draft).length
  show(head('Reseed '+event().name+'?')+
    '<div class="inside"><p>Place the fastest six in the last heat. Lane order is 3, 4, 2, 5, 1, 6. Unseeded swimmers go last in seed order. Scratches stay out.</p>'+
    (pending?'<p>Uses saved times. '+pending+' pending draft'+(pending===1?' stays':'s stay')+' separate.</p>':'')+
    '<strong>'+(changed.length?changed.length+' lane assignments will change':'All assignments already match the seed times.')+'</strong>'+
    (changed.length?'<div class="diff">'+changed.map(r=>{
      const prev=byId(rows(),r.entry_id)
      return '<div><span>'+r.name+' · '+r.swimmer_id+'</span><b>H'+prev.heat+' L'+prev.lane+' → H'+r.heat+' L'+r.lane+'</b></div>'
    }).join('')+'</div>':'')+
    '<div class="bottom">'+cancel+action('confirm','Reseed event')+'</div></div>')
  $('confirm').onclick=()=>commit(null,'Reseeded '+event().name,seed)
}
function download(data,type,extension){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([data],{type}))
  a.download='riverside-'+meet.date+'.'+extension
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function files(message=''){
  const count=Object.keys(state.drafts).length
  const item=(id,iconName,t,detail)=>'<button id="'+id+'" class="fileAction">'+icon(iconName,25)+'<span><b>'+t+'</b><small>'+detail+'</small></span></button>'
  show(head('Meet files','Riverside Club Meet · Both events')+
    '<div class="inside"><div class="error" role="alert" id="fileError">'+escapeText(message)+'</div>'+
    item('getJson','download','Export meet (.json)','Continue on another device with entries, lanes, scratches, drafts and undo history.')+
    item('getCsv','table','Export CSV','All '+state.entries.length+' entries with current lanes and saved seed times.')+
    item('loadMeet','upload','Import meet (.json)','Open an editable copy from another device.')+
    (count?'<p class="help">'+count+' time draft'+(count===1?'':'s')+' included in JSON. CSV and print use committed times.</p>':'')+'</div>')
  $('getJson').onclick=()=>{download(JSON.stringify({...state,editor:null},null,2),'application/json','json');close()}
  $('getCsv').onclick=()=>{download(csvText(state),'text/csv;charset=utf-8','csv');close()}
  $('loadMeet').onclick=pickFile
}
function pickFile(){$('load').value='';$('load').click()}
$('export').onclick=()=>files()
$('import').onclick=pickFile
$('load').onchange=async()=>{
  const f=$('load').files[0]
  if(!f)return
  let next
  try{next=readMeet(await f.text())}
  catch{files('Could not open this file. Choose a complete Riverside meet exported as JSON.');return}
  const count=Object.keys(next.drafts).length
  show(head('Import meet?','Riverside Club Meet')+
    '<div class="inside"><p><strong>'+escapeText(f.name)+'</strong></p><p>'+next.entries.length+' entries · '+next.entries.filter(r=>!racing(r)).length+' scratched · '+count+' time drafts</p><p>This replaces both events and their undo history on this device.</p><div class="bottom">'+cancel+action('confirm','Import meet')+'</div></div>')
  $('confirm').onclick=()=>{
    close()
    state=next
    state.editor=null
    invalidLocal=false
    persist()
    render()
    scrollTo(0,0)
    tell('Imported · '+event().name)
  }
}
function renderPaper(){
  $('paper').innerHTML=meet.events.map((ev,i)=>{
    const list=fromEvent(state,ev.id)
    const scr=list.filter(r=>!racing(r))
    return '<article><div class="printedTitle"><strong>'+meet.name+'</strong><span>'+day+'</span></div><h1>'+ev.name+'</h1>'+
      range(countHeats(list)).map(h=>'<section><h2>Heat '+h+'</h2><table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Notes</th></tr></thead><tbody>'+
        ids.map(l=>{
          const r=slot(list,h,l)
          return '<tr><td>'+l+'</td>'+(r?'<td>'+(racing(r)?r.name:'Vacant')+'</td><td>'+(racing(r)?r.swimmer_id:'')+'</td><td>'+(racing(r)?r.team:'')+'</td><td>'+(racing(r)?time(r.seed_time):'')+'</td><td>'+(racing(r)?'':'Scratch')+'</td>':'<td colspan="5">Vacant</td>')+'</tr>'
        }).join('')+'</tbody></table></section>').join('')+
      (scr.length?'<h2>Scratches</h2>'+scr.map(r=>'<p>Heat '+r.prior_heat+', lane '+r.prior_lane+' · '+label(r)+' · '+time(r.seed_time)+'</p>').join(''):'')+'</article>'
  }).join('')
}
$('print').onclick=()=>{tell('');window.print()}
persist()
render()
if(state.editor)editTime(byId(rows(),state.editor))
