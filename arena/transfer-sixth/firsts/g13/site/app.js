import {copy,validTime,active,placed,rowsOf,slot,previous,byId,hasDraft,seed,move,scratch,freeLane,restore,fromCSV,asCSV,portable,openJSON} from './model.js'

const $ = selector => document.querySelector(selector)
const modal = $('#modal')
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon = name => '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>'
const key = 'heat-sheet.v1:'+location.pathname.replace(/index\.html$/,'')
const dateText = d => new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})
const time = row => row.seed_time || 'Unseeded'
const locationOf = (h,l) => 'Heat '+h+' · Lane '+l
const where = row => placed(row) ? locationOf(row.heat,row.lane) : active(row) ? 'Unassigned' : 'Scratched'
const swimmer = r => esc(r.name)+' · '+esc(r.swimmer_id)
const nLabel = (n,s) => n+' '+(n===1?s:s==='entry'?'entries':s+'s')
const eventName = id => state.meet.events.find(e=>e.id===id).name
const currentRows = () => rowsOf(state,state.current_event)
let state,base,undo=[],redo=[],hideNotice,focusAfter
function persist() {
  try {
    localStorage.setItem(key,JSON.stringify(portable(state,undo,redo)))
    const n = Object.keys(state.drafts).length
    $('#saved').innerHTML = icon('check')+(n ? nLabel(n,'draft')+' saved' : 'Saved on device')
    $('#saved').classList.remove('error')
  } catch {
    $('#saved').textContent = 'Storage full · Export to save'
    $('#saved').classList.add('error')
    notify('Could not save on this device. Export the meet to keep changes.')
  }
}
function notify(message) {
  const msg = $('#notice')
  msg.textContent = message
  msg.hidden = false
  clearTimeout(hideNotice)
  hideNotice = setTimeout(()=>msg.hidden = true, 3000)
}
function finish(message,id) {
  if (modal.open) modal.close()
  persist()
  render()
  if (id) focusEntry(id)
  if (message) notify(message)
}
function focusEntry(id) {
  const btn = [...document.querySelectorAll('#board [data-edit]')].find(el=>el.dataset.edit===id)
  if (btn) {
    btn.focus({preventScroll:true})
    btn.scrollIntoView({block:'nearest'})
    btn.closest('.row').classList.add('highlight')
  }
}
function edit(label, apply, id) {
  undo.push({state:copy(state),label,id})
  if (undo.length>40) undo.shift()
  redo = []
  apply()
  finish(label,id)
}
function travel(from, to, verb) {
  if (!from.length) return
  const {state:past,label,id} = from.pop()
  to.push({state:copy(state),label,id})
  // Drafts are independent of placement history and follow their entry IDs.
  past.drafts = {...state.drafts}
  state = past
  finish(verb+' · '+label,id)
}

function rowHTML(r,h,l,isScratch=false) {
  const lane = '<span class="lane">'+(l||'–')+'</span>'
  const loc = h ? locationOf(h,l) : 'Unassigned'
  const fill = '<button class="swap" data-fill="'+h+','+l+'" title="Fill '+loc+'" aria-label="Fill '+loc+'">'+icon('plus')+'</button>'
  if (!r) return '<div class="row vacant"><button class="line" data-fill="'+h+','+l+'">'+lane+'<span>Vacant</span></button>'+fill+'</div>'
  const id = esc(r.entry_id), name=esc(r.name), sid=esc(r.swimmer_id),team=esc(r.team)
  const draft=hasDraft(state,r.entry_id)
  const action = isScratch && h ? fill : isScratch ? '' : '<button class="swap" data-move="'+id+'" aria-label="Move or swap '+name+' '+sid+' · '+loc+'" title="Move or swap lanes">'+icon('swap')+'</button>'
  const status = isScratch ? '<span class="scratch-tag">'+(h?'Vacant · ':'')+'Scratched</span>' : draft ? '<span class="draft-tag">Draft</span>' : ''
  const title=(isScratch?'Review scratch':'Edit entry')+' · '+name+' · '+sid+' · '+team+' · '+loc+' · '+time(r)
  return '<div class="row'+(isScratch?' scratched':'')+'"><button class="line" data-edit="'+id+'" title="'+title+'" aria-label="'+title+'">'+lane+
    '<span class="swimmer"><strong>'+name+'</strong><small>'+sid+'<span class="short-team"> · '+team+'</span></small></span><span class="team">'+team+'</span>'+
    '<span class="clock'+(!r.seed_time?' nt':'')+'">'+time(r)+status+'</span></button>'+action+'</div>'
}
function tableHead() {
  return '<div class="column-labels"><span>Lane</span><span>Swimmer</span><span class="team">Team</span><span class="editable">'+icon('edit')+' Seed time</span><span class="move-label">Move</span></div>'
}
function render() {
  const {meet,current_event:event} = state
  document.title = 'Heat Sheet · '+meet.name
  $('#meet-name').textContent = meet.name
  $('#meta').innerHTML = icon('calendar')+esc(dateText(meet.date))+'<b></b>'+icon('pool')+meet.lanes+' lanes'
  for(const [name,stack] of [['undo',undo],['redo',redo]]) {
    const btn=$('#'+name)
    btn.disabled=!stack.length
    btn.title=name[0].toUpperCase()+name.slice(1)+(stack.length?' · '+stack.at(-1).label:'')
  }
  $('#events').innerHTML = meet.events.map(e=>{
    const rows=rowsOf(state,e.id)
    const draft = rows.some(r=>hasDraft(state,r.entry_id))
    return '<button aria-pressed="'+(event===e.id)+'" data-event="'+esc(e.id)+'">'+esc(e.name)+'<span class="count" title="Active entries">'+rows.filter(active).length+'</span>'+(draft?'<i title="Time draft"></i>':'')+'</button>'
  }).join('')
  const rows = currentRows(), shown = new Set()
  let out = ''
  for(let h=1;h<=state.heats[event];h++) {
    const n=rows.filter(r=>placed(r)&&r.heat===h).length
    let lanes=''
    for(let l=1;l<=meet.lanes;l++){
      const occupied=slot(rows,h,l),r=occupied||previous(rows,h,l)
      if(r) shown.add(r.entry_id)
      lanes+=rowHTML(r,h,l,r&&!occupied)
    }
    out+='<section class="heat" aria-label="Heat '+h+'"><div class="heat-title"><h2>Heat '+h+'</h2><span>'+nLabel(n,'swimmer')+'</span></div>'+tableHead()+lanes+'</section>'
  }
  const rest = rows.filter(r=>!shown.has(r.entry_id))
  if(rest.length) out+='<section class="heat other"><div class="heat-title"><h2>Unassigned &amp; scratched</h2><span>'+rest.length+'</span></div>'+tableHead()+rest.map(r=>rowHTML(r,null,null,!active(r))).join('')+'</section>'
  $('#board').innerHTML=out
  $('#paper').innerHTML=printHTML()
}
function printHTML() {
  return state.meet.events.map(e=>{
    const rows=rowsOf(state,e.id)
    const seen = new Set()
    function item(r,l,comment) {
      if (r) seen.add(r.entry_id)
      return '<tr><td>'+(l||'–')+'</td><td>'+esc(r?.name || 'Vacant')+'</td><td>'+esc(r?.swimmer_id)+'</td><td>'+esc(r?.team)+'</td><td>'+(r?time(r):'')+'</td><td>'+comment+'</td></tr>'
    }
    const table=(heading,content)=>'<section><h3>'+heading+'</h3><table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>'+content+'</tbody></table></section>'
    let out='<article><p>'+esc(state.meet.name)+' · '+esc(dateText(state.meet.date))+'</p><h2>'+esc(e.name)+' · '+esc(e.id)+'</h2>'
    for(let h=1;h<=state.heats[e.id];h++){
      let body=''
      for(let l=1;l<=state.meet.lanes;l++){
        const r=slot(rows,h,l)||previous(rows,h,l)
        body+=item(r,l,!r?'Open':active(r)?'':'Scratched · Vacant')
      }
      out+=table('Heat '+h+' of '+state.heats[e.id],body)
    }
    const rest=rows.filter(r=>!seen.has(r.entry_id))
    if(rest.length) out+=table('Other entries',rest.map(r=>item(r,null,active(r)?'Unassigned':'Scratched'+(r.previous_heat?' · H'+r.previous_heat+' L'+r.previous_lane:''))).join(''))
    return out+'</article>'
  }).join('')
}

function show(title,subtitle,body,footer='',wide=false) {
  $('#notice').hidden=true
  modal.className = wide ? 'wide' : ''
  modal.innerHTML='<div class="modal-top"><div><h2 id="modal-heading">'+title+'</h2>'+(subtitle?'<p>'+subtitle+'</p>':'')+'</div><button class="dismiss" aria-label="Close" title="Close">'+icon('close')+'</button></div><div class="body">'+body+'</div>'+(footer?'<div class="actions">'+footer+'</div>':'')
  if (!modal.open) modal.showModal()
  modal.querySelector('.body').scrollTop=0
  modal.querySelector('.dismiss').onclick=()=>modal.close()
  modal.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>modal.close())
  modal.querySelector('.dismiss').focus({preventScroll:true})
}
const cancel='<button data-cancel>Cancel</button>'
const primary=(label,cls='')=>'<button id="go" class="primary '+cls+'">'+label+'</button>'
function confirmAction(title,subtitle,body,button,execute,danger=false) {
  show(title,subtitle,'<p>'+body+'</p>',cancel+primary(button,danger?'danger':''))
  $('#go').onclick=execute
}
function showEntry(r) {
  const id=r.entry_id, original=state.original_entries.find(o=>o.entry_id===id)
  const before = r.previous_heat ? ' · Previously '+locationOf(r.previous_heat,r.previous_lane) : ''
  const tag=esc(eventName(r.event_id))+' · '+esc(r.team)+'<br>'+where(r)+before
  const laneActions = active(r) ?
    '<button id="move">'+icon('swap')+'Move or swap</button><button id="scratch" class="destructive">'+icon('minus')+'Scratch</button>' :
    '<button id="restore">'+icon('undo')+'Restore to '+locationOf(...freeLane(state,r))+'</button>'
  show(swimmer(r),tag,
    '<div class="field"><label for="time">Seed time</label><span>mm:ss.hh</span></div>'+
    '<div class="time-wrap"><input id="time" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Unseeded" aria-describedby="hint"><button id="clear" title="Clear time" aria-label="Clear time">'+icon('close')+'</button></div>'+
    '<p id="hint" aria-live="polite"></p>'+
    '<div class="original"><span>Original · '+time(original)+'</span><button id="discard">Discard draft</button></div>'+
    '<div class="entry-tools">'+laneActions+'</div>',
    '<button data-cancel id="leave">Close</button>'+primary('Save time'))
  const input=$('#time')
  input.value=hasDraft(state,id)?state.drafts[id]:r.seed_time
  function update() {
    const invalid=!validTime(input.value), dirty=hasDraft(state,id)
    input.setAttribute('aria-invalid', String(invalid))
    $('#discard').hidden=!dirty
    $('#go').disabled=invalid||!dirty
    $('#leave').textContent=dirty?'Keep draft':'Close'
    $('#hint').textContent=invalid?'Use mm:ss.hh with seconds from 00 to 59, e.g. 00:31.85.':dirty?'Draft saved · Current time '+time(r):'Leave blank for an unseeded entry.'
    $('#hint').className=invalid?'invalid':''
  }
  input.oninput=()=>{
    if(input.value===r.seed_time) delete state.drafts[id]
    else state.drafts[id]=input.value
    persist()
    render()
    update()
  }
  input.onkeydown=e=>{if(e.key==='Enter') $('#go').click()}
  $('#clear').onclick=()=>{input.value='';input.oninput();input.focus()}
  $('#discard').onclick=()=>{input.value=r.seed_time;input.oninput()}
  $('#go').onclick=()=>{
    const t=input.value
    if(!validTime(t)) return
    delete state.drafts[id]
    edit(r.name+' · '+(t||'Unseeded'),()=>r.seed_time=t,id)
  }
  if(active(r)){
    $('#move').onclick=()=>pickLane(r)
    $('#scratch').onclick=()=>{
      confirmAction('Scratch '+esc(r.name)+'?',esc(r.team)+' · '+esc(r.swimmer_id)+' · '+esc(eventName(r.event_id)),
        placed(r)?where(r)+' will stay vacant. Other lanes stay in place.':'This entry will stay on the roster as scratched.',
        'Scratch swimmer',()=>edit('Scratched '+r.name,()=>scratch(r),id),true)
    }
  } else $('#restore').onclick=()=>edit('Restored '+r.name,()=>restore(state,r),id)
  update()
  if (matchMedia('(pointer: fine)').matches) input.focus({preventScroll:true})
  input.onfocus=()=>input.select()
  if(document.activeElement===input) input.select()
}

function pickLane(r) {
  const rows=currentRows()
  let panels=''
  for(let h=1;h<=state.heats[r.event_id];h++){
    let buttons=''
    for(let l=1;l<=state.meet.lanes;l++){
      const t=slot(rows,h,l)
      buttons+='<button data-target="'+h+','+l+'" '+(t===r?'disabled':'')+' aria-pressed="false" aria-label="Heat '+h+', Lane '+l+', '+(t?swimmer(t):'Vacant')+'"><span>'+l+'</span><div>'+(t?'<strong>'+esc(t.name)+'</strong><small>'+esc(t.swimmer_id)+' · '+esc(t.team)+'</small>':'Vacant')+'</div></button>'
    }
    panels+='<section><h3>Heat '+h+'</h3>'+buttons+'</section>'
  }
  show('Move or swap',swimmer(r)+' · '+where(r)+'<br>'+esc(eventName(r.event_id)),
    '<div class="pick">'+panels+'</div>',cancel+primary('Choose a lane'),true)
  $('#go').disabled=true
  modal.querySelectorAll('[data-target]').forEach(b=>b.onclick=()=>{
    modal.querySelectorAll('[data-target]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)))
    const [h,l]=b.dataset.target.split(',').map(Number)
    const t=slot(rows,h,l)
    const label=t?'Swap':'Move'
    $('#go').textContent=label+' · H'+h+' L'+l
    $('#go').disabled=false
    $('#go').onclick=()=>edit((t?'Swapped ':'Moved ')+r.name+' · '+locationOf(h,l),()=>move(state,r.entry_id,h,l),r.entry_id)
  })
}
function chooseFill(h,l) {
  const rows=currentRows()
  const old=previous(rows,h,l)
  const candidates=rows.filter(active).sort((a,b)=>a.heat-b.heat||a.lane-b.lane)
  show('Fill '+locationOf(h,l),esc(eventName(state.current_event)),
    (old?'<button class="choice" id="restore">'+icon('undo')+'Restore '+swimmer(old)+'</button>':'')+
    '<div id="matches">'+candidates.map(r=>matchButton(r,false)).join('')+'</div>',cancel)
  if(old) $('#restore').onclick=()=>edit('Restored '+old.name,()=>restore(state,old),old.entry_id)
  modal.querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>{
    const r=byId(state,b.dataset.result)
    confirmAction('Move '+esc(r.name)+'?',esc(r.team)+' · '+esc(r.swimmer_id)+' · '+esc(eventName(r.event_id)),
      where(r)+' &rarr; '+locationOf(h,l),'Move swimmer',()=>edit('Moved '+r.name+' · '+locationOf(h,l),()=>move(state,r.entry_id,h,l),r.entry_id))
  })
}
function matchButton(r,both) {
  return '<button data-result="'+esc(r.entry_id)+'"><span><strong>'+swimmer(r)+'</strong><small>'+esc(r.team)+' · '+time(r)+'</small></span><span>'+(both?esc(eventName(r.event_id))+'<br>':'')+where(r)+'</span></button>'
}
function search() {
  show('Find swimmer','',
    '<input id="search" type="search" placeholder="Name, team or ID" aria-label="Name, team or ID" autocomplete="off"><div id="matches"></div>')
  const input=$('#search')
  const rows=[...currentRows(),...state.entries.filter(r=>r.event_id!==state.current_event)]
  input.oninput=()=>{
    const term=input.value.trim().toLowerCase()
    const results=rows.filter(r=>[r.name,r.team,r.swimmer_id,r.entry_id].join(' ').toLowerCase().includes(term))
    $('#matches').innerHTML=results.map(r=>matchButton(r,true)).join('')||'<p>No matching swimmers</p>'
  }
  $('#matches').onclick=e=>{
    const b=e.target.closest('[data-result]')
    if(!b) return
    const r=byId(state,b.dataset.result)
    state.current_event=r.event_id
    persist()
    render()
    focusAfter=r.entry_id
    showEntry(r)
  }
  input.oninput()
  input.focus()
}

function reseed() {
  const event=state.current_event, rows=currentRows()
  const next=copy(state)
  seed(next,event)
  const changed=rows.filter(r=>{
    const target=byId(next,r.entry_id)
    return r.heat!==target.heat||r.lane!==target.lane
  }).length
  const unfinished = rows.filter(r=>hasDraft(state,r.entry_id)).length
  confirmAction('Reseed '+esc(eventName(event))+'?',nLabel(rows.filter(active).length,'swimmer')+' · '+nLabel(next.heats[event],'heat'),
    (changed?nLabel(changed,'swimmer')+' will change lanes or heats.':'All swimmers are already in seed order.')+' The fastest six swim last, in lane order 3, 4, 2, 5, 1, 6.'+(unfinished?' Only saved times are used. '+nLabel(unfinished,'draft')+' will stay open.':''),
    'Reseed event',()=>edit('Reseeded '+eventName(event),()=>seed(state,event)))
}

function download(ext) {
  const json=ext==='json'
  const value=json ? JSON.stringify(portable(state,undo,redo),null,2) : asCSV(state)
  const url=URL.createObjectURL(new Blob([value],{type:(json?'application/json':'text/csv')+';charset=utf-8'}))
  const a=document.createElement('a')
  a.href=url
  a.download=state.meet.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+state.meet.date+'.'+ext
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
  modal.close()
}
function exportsDialog() {
  show('Export meet',esc(state.meet.name)+' · '+nLabel(state.meet.events.length,'event')+' · '+nLabel(state.entries.length,'entry'),
    '<button class="choice" id="json">'+icon('json')+'<span><strong>Meet file (.json)</strong><small>Open on another device with entries, lanes, scratches, drafts and undo history.</small></span>'+icon('download')+'</button>'+
    '<button class="choice" id="csv">'+icon('csv')+'<span><strong>Lane assignments (.csv)</strong><small>All entries, times and lane changes for a spreadsheet.</small></span>'+icon('download')+'</button>')
  $('#json').onclick=()=>download('json')
  $('#csv').onclick=()=>download('csv')
}
async function openMeet(file) {
  if(!file) return
  try {
    const content=await file.text()
    const csv=/\.csv$/i.test(file.name)
    const incoming=csv ? {state:fromCSV(base,content),undo:[],redo:[]} : openJSON(content,base)
    const next=incoming.state
    const count=next.entries.filter(r=>!active(r)).length
    confirmAction('Open '+esc(next.meet.name)+'?',esc(file.name),
      next.entries.length+' entries · '+count+' scratched · '+nLabel(Object.keys(next.drafts).length,'draft')+'<br><br>This will replace the meet saved on this device.',
      'Open meet',()=>{
        state=next
        undo=incoming.undo
        redo=incoming.redo
        finish('Opened '+state.meet.name)
        window.scrollTo(0,0)
      })
  } catch (error) {
    show('Could not open file',esc(file.name),'<p class="invalid">'+esc(error.message)+'</p>','<button data-cancel>Close</button>'+primary('Choose file'))
    $('#go').onclick=()=>$('#file').click()
  }
}
function attach() {
  $('#board').onclick=e=>{
    const b=e.target.closest('button')
    if(!b) return
    const id=b.dataset.edit||b.dataset.move
    focusAfter=id
    if(b.hasAttribute('data-edit')) showEntry(byId(state,id))
    else if(b.hasAttribute('data-move')) pickLane(byId(state,id))
    else if(b.hasAttribute('data-fill')) chooseFill(...b.dataset.fill.split(',').map(Number))
  }
  $('#events').onclick=e=>{
    const b=e.target.closest('[data-event]')
    if(!b||b.dataset.event===state.current_event) return
    state.current_event=b.dataset.event
    persist()
    render()
    $('#events [aria-pressed=true]').focus({preventScroll:true})
  }
  $('#reseed').onclick=reseed
  $('#find').onclick=search
  $('#export').onclick=exportsDialog
  $('#open').onclick=()=>$('#file').click()
  $('#file').onchange=e=>{
    const file=e.target.files[0]
    e.target.value=''
    openMeet(file)
  }
  $('#print').onclick=()=>window.print()
  $('#undo').onclick=()=>travel(undo,redo,'Undid')
  $('#redo').onclick=()=>travel(redo,undo,'Redid')
  modal.addEventListener('close',()=>{
    if(focusAfter && !modal.open && document.activeElement===document.body) focusEntry(focusAfter)
    focusAfter=null
  })
  modal.addEventListener('click',e=>{
    if(e.target!==modal) return
    const r=modal.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close()
  })
  document.addEventListener('keydown',e=>{
    if(modal.open||e.altKey||e.target.tagName==='INPUT') return
    const mod=e.ctrlKey||e.metaKey, k=e.key.toLowerCase()
    if(mod&&['z','y'].includes(k)){
      e.preventDefault()
      $(e.shiftKey||k==='y'?'#redo':'#undo').click()
    } else if(!mod&&k==='/'){
      e.preventDefault()
      search()
    }
  })
}
async function boot() {
  const [meet,csv] = await Promise.all([fetch('./meet.json').then(x=>x.json()),fetch('./entries.csv').then(x=>x.text())])
  base=meet
  let saved
  try {
    const text=localStorage.getItem(key)
    if(text) saved=openJSON(text,meet)
  } catch { notify('Opening the original entries. A saved meet could not be read.') }
  if(saved) ({state,undo,redo}=saved)
  else state=fromCSV(meet,csv)
  attach()
  render()
  persist()
}
boot().catch(error=>$('#board').textContent=error.message)
