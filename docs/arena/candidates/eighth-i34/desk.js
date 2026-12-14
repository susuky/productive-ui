import {sceneMark} from './art.js'

const $ = id => document.getElementById(id)
const icon = name => '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>'
const esc = str => String(str).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c])
const phone = matchMedia('(max-width: 850px)')
const storageKey = 'cue-desk:' + new URL('.', location.href).pathname
const fields = ['trigger','action','note']
const fileDialog = $('fileMenu')
const editor = $('editor')
const showScene = scene => scene==='Bows' ? scene : 'Scene '+scene
const pad = n => String(n).padStart(2,'0')
const label = cue => cue.department + ' ' + cue.number
const cueText = cue => esc(label(cue))
const dept = cue => ['SND','FLY','LX'].includes(cue.department) ? cue.department : 'LX'
const tag = cue => '<span class="tag '+dept(cue)+'">'+icon(dept(cue))+cueText(cue)+'</span>'
const isCalled = id => state.calledCueIds.includes(id)
const at = id => state.cues.findIndex(c => c.id===id)
const cueById = id => state.cues[at(id)]
const latest = () => state.history.at(-1)
const replay = () => state.redo?.at(-1)
const say = message => { $('announcement').textContent = message }

let state, editing, openedFrom, saved = true
const drafts = new Map()

function persist(next) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next))
    saved = true
  } catch { saved = false }
  $('saved').innerHTML = saved ? icon('check')+'Saved locally' : 'Not saved'
  $('saved').classList.toggle('error', !saved)
  $('retry').hidden = saved
  document.body.classList.toggle('unsaved',!saved)
  return saved
}
$('retry').onclick = () => persist(state)

// Inverses keep only the affected fields. A repeated call keeps its earlier called mark.
function apply(change, side, next) {
  const value = change[side]
  if ('nextCueId' in value) next.nextCueId = value.nextCueId
  if ('called' in value) {
    const ids = new Set(next.calledCueIds)
    if (value.called) ids.add(change.id)
    else ids.delete(change.id)
    next.calledCueIds = [...ids]
  }
  if (value.cue) {
    const index = next.cues.findIndex(c => c.id===change.id)
    const [cue] = next.cues.splice(index,1)
    for (const field of fields) cue[field] = value.cue[field]
    next.cues.splice(value.index,0,cue)
  }
}
function commit(change, mode='new') {
  if (!change) return
  const next = structuredClone(state)
  if (mode==='undo') {
    next.history.pop()
    ;(next.redo ||= []).push(change)
  } else {
    if (mode==='redo') next.redo.pop()
    else delete next.redo
    next.history.push(change)
  }
  apply(change,mode==='undo'?'before':'after',next)
  state = next
  persist(state)
  paint()
  const isCorrection = !!change.after.cue
  reveal(isCorrection ? change.id : (state.nextCueId || change.id))
  say(({undo:'Undid ',redo:'Redid ',new:''})[mode]+change.label)
}
function go() {
  const id = state.nextCueId
  if (!id) return
  const cue = cueById(id)
  commit({id,label:'call '+label(cue),before:{nextCueId:id,called:isCalled(id)},
    after:{nextCueId:state.cues[at(id)+1]?.id ?? null,called:true}})
  if (!state.nextCueId) $('undo').focus()
}
function jump(id) {
  if (state.nextCueId!==id) commit({id,label:'jump to '+label(cueById(id)),
    before:{nextCueId:state.nextCueId},after:{nextCueId:id}})
  showDesk()
}
function undo() {
  if (!latest()) return
  commit(latest(),'undo')
  if (!latest()) (phone.matches && document.body.classList.contains('browsing') ? $('back') : $('redo')).focus()
}
function redo() {
  if (!replay()) return
  commit(replay(),'redo')
  if (!replay()) $('undo').focus()
}
$('go').onclick = go
$('undo').onclick = undo
$('redo').onclick = redo
$('sheetUndo').onclick = undo

function control(id,action,change) {
  const button = $(id)
  button.disabled = !change
  button.title = action + (change ? ' '+change.label : '')
  button.setAttribute('aria-label',button.title)
}
function paint() {
  document.title = state.show.title+' · Cue desk'
  $('title').textContent = state.show.title
  $('revision').textContent = state.show.revision
  $('called').textContent = state.calledCueIds.length + ' of ' + state.cues.length + ' called'
  control('undo','Undo',latest())
  control('sheetUndo','Undo',latest())
  control('redo','Redo',replay())
  paintCall()
  paintSheet()
}
function paintCall() {
  const i = at(state.nextCueId), c = state.cues[i]
  $('go').disabled = !c
  $('go').setAttribute('aria-label',c?'GO · Call '+label(c):'GO · End of show')
  $('prompt').scrollTop = 0
  if (!c) {
    $('active').className='finished'
    $('active').innerHTML = `<div class="status">${icon('check')} End of show</div>
      <h2>${state.calledCueIds.length} of ${state.cues.length} cues called</h2>
      <button id="first">Set ${cueText(state.cues[0])} next</button>`
    $('first').onclick = () => jump(state.cues[0].id)
    $('coming').innerHTML=''
    return
  }
  $('active').className = dept(c)
  $('active').innerHTML = `<div class="topline">
    <strong class="status">${icon('go')} Next</strong>
    <span>${esc(showScene(c.scene))}</span>
    <span class="counter">${pad(i+1)} / ${pad(state.cues.length)}</span>
    <button id="activeEdit" title="Edit or move ${cueText(c)}" aria-label="Edit ${cueText(c)}">${icon('edit')}Edit</button>
    </div>
    <div class="signal"><h2>${cueText(c)}</h2>${sceneMark(dept(c))}</div>
    <div class="read">
      <div class="trigger">${esc(c.trigger)}</div>
      <div class="action">${esc(c.action)}</div>
      ${c.note?'<div class="note">'+icon('note')+'<span>'+esc(c.note)+'</span></div>':''}
    </div>`
  $('activeEdit').onclick = () => edit(c.id,'activeEdit')
  const following = state.cues.slice(i+1,i+3)
  $('coming').innerHTML = `<h3>Following</h3>` + (following.length ? following.map(n=>`
    <div class="upcoming">
      ${tag(n)}
      <div><strong>${esc(n.trigger)}</strong><div>${esc(n.action)}</div></div>
      <button data-edit="${esc(n.id)}" aria-label="Edit ${cueText(n)}" title="Edit or move ${cueText(n)}">${icon('edit')}</button>
    </div>`).join('') : '<p>End of show</p>')
}
function paintSheet() {
  $('department').options[0].textContent=matchMedia('(max-width:630px)').matches ? 'All depts' : 'All departments'
  const query = $('search').value.toLowerCase().trim()
  const words = query.split(/\s+/), filter = $('department').value
  const labelSearch = query.match(/^(lx|snd|fly)?\s*(\d+(?:\.\d*)?)?$/)
  let lastScene, count=0, html=''
  state.cues.forEach((c,i)=>{
    if (filter && c.department!==filter) return
    const haystack = [c.id,showScene(c.scene),label(c),c.department+c.number,c.trigger,c.action,c.note].join(' ').toLowerCase()
    if (labelSearch) {
      const [,department,number] = labelSearch
      if (department && c.department.toLowerCase()!==department) return
      if (number && !c.number.startsWith(number)) return
    } else if (!words.every(word => haystack.includes(word))) return
    count++
    const active = c.id===state.nextCueId, called=isCalled(c.id), name=cueText(c)
    if (lastScene!==c.scene) {
      html += '<h3 class="scene">'+esc(showScene(c.scene))+'</h3>'
      lastScene=c.scene
    }
    html += `<div class="row${active?' current':''}${called?' called':''}" data-row="${esc(c.id)}">
      <button class="select" data-next="${esc(c.id)}"  ${active?'aria-current="step"':''} title="${active?'Next cue':'Set '+name+' next'}">
        <span class="visually-hidden">${active?'Next cue':'Set next'} ${esc(c.id)}${called?', called':''}</span><span class="index">${active?icon('go'):called?icon('check'):pad(i+1)}</span>
        ${tag(c)}
        <span class="detail"><strong>${esc(c.trigger)}</strong><span>${esc(c.action)}</span></span>
        <span class="row-state">${active?'Next':called?'Called':''}</span>
        ${active?'':'<span class="jump">Set next</span>'}
      </button>
      <button data-edit="${esc(c.id)}" aria-label="Edit or move ${name}, ${esc(c.id)}" title="Edit or move ${name}">${icon('edit')}</button>
    </div>`
  })
  $('total').textContent = count===state.cues.length ? '' : count+' / '+state.cues.length
  $('rows').innerHTML = html || '<div class="empty">No matching cues<button id="clear">Clear filters</button></div>'
  if (!count) $('clear').onclick = () => {clearFilters();$('search').focus()}
}
function reveal(id) {
  const row = [...$('rows').querySelectorAll('.row')].find(r=>r.dataset.row===id)
  if (!row?.offsetWidth) return
  const bounds = row.getBoundingClientRect()
  const frame = $('rows').getBoundingClientRect()
  const needsContext = id===state.nextCueId && (bounds.top<frame.top || bounds.bottom>frame.bottom - 1.6*bounds.height)
  row.scrollIntoView({block:needsContext?'center':'nearest'})
}
function filter() {
  paintSheet()
  $('rows').scrollTop = 0
}
function clearFilters() {
  $('search').value=''
  $('department').value=''
  filter()
}
$('search').oninput = filter
$('department').onchange = filter
function showDesk(){
  document.body.classList.remove('browsing')
  ;(state.nextCueId ? $('go') : $('first')).focus({preventScroll:true})
}
$('back').onclick = showDesk
$('sheetButton').onclick = () => {
  document.body.classList.add('browsing')
  reveal(state.nextCueId)
  $('back').focus()
}
matchMedia('(max-width:630px)').addEventListener('change', paintSheet)
phone.addEventListener('change', () => {
  if (!phone.matches) document.body.classList.remove('browsing')
  reveal(state.nextCueId)
})
for (const container of [$('rows'),$('coming')]) container.onclick = e => {
  const button = e.target.closest('button')
  if (button?.dataset.next) jump(button.dataset.next)
  if (button?.dataset.edit) edit(button.dataset.edit,container.id)
}

function readEdit() {
  return {cue:Object.fromEntries(fields.map(f=>[f,$(f).value])),index:Number($('position').value)}
}
function movePreview() {
  const j = Number($('position').value)
  const others = state.cues.filter(c=>c.id!==editing)
  $('up').disabled = j===0
  $('down').disabled = j===others.length
  $('between').textContent = [others[j-1]?'After '+label(others[j-1]):'First cue',others[j]?'before '+label(others[j]):'last cue'].join(' · ')
}
function edit(id,from) {
  editing = id
  openedFrom = from
  const cue = cueById(id)
  const draft = drafts.get(id)
  $('editTitle').textContent = 'Edit '+label(cue)
  $('editID').textContent = cue.id
  for (const key of fields) $(key).value = (draft?.cue||cue)[key]
  $('position').replaceChildren(...state.cues.map((c,i)=>new Option(pad(i+1)+' · '+label(c)+(c.id===id?' (current)':''),i)))
  $('position').value = draft?.index ?? at(id)
  movePreview()
  editor.showModal()
  editor.querySelector('.fields').scrollTop = 0
}
function closeEdit() {
  editor.close()
  const from = openedFrom==='activeEdit' ? $('activeEdit') :
    [...$(openedFrom).querySelectorAll('button[data-edit]')].find(b=>b.dataset.edit===editing)
  if (from) from.focus({preventScroll:true})
  else $('search').focus()
}
editor.oncancel = e => {e.preventDefault();drafts.set(editing,readEdit());closeEdit()}
editor.querySelector('.exit').onclick = () => {drafts.set(editing,readEdit());closeEdit()}
editor.querySelector('.cancel').onclick = () => {drafts.delete(editing);closeEdit()}
$('position').onchange = movePreview
for (const d of ['up','down']) $(d).onclick = () => {
  $('position').selectedIndex += d==='up'?-1:1
  movePreview()
  if ($(d).disabled) $('position').focus()
}
$('change').onsubmit = e => {
  e.preventDefault()
  const current = cueById(editing)
  const before = {cue:Object.fromEntries(fields.map(f=>[f,current[f]])),index:at(editing)}
  const after = readEdit()
  const moved = before.index!==after.index
  const changed = fields.some(f=>before.cue[f]!==after.cue[f])
  drafts.delete(editing)
  if (changed||moved) {
    const action = moved ? (changed?'edit and move':'move') : 'edit'
    commit({id:editing,before,after,label:action+' '+label(current)})
  }
  closeEdit()
}

function showFiles() {
  $('fileInfo').textContent = [state.show.title, state.show.revision, state.cues.length+' cues',saved?'Saved locally':'Not saved · download a copy'].join(' · ')
  $('fileError').textContent=''
  fileDialog.showModal()
}
$('files').onclick = showFiles
fileDialog.querySelector('.exit').onclick = () => fileDialog.close()
function download(content,type,ext) {
  const link = document.createElement('a')
  const url = URL.createObjectURL(new Blob([content],{type}))
  link.href=url
  link.download=state.show.title+' - '+state.show.revision+'.'+ext
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
  fileDialog.close()
}
$('download').onclick = () => download(JSON.stringify(state,null,2),'application/json','json')
$('csv').onclick = () => {
  const keys = ['id','scene','department','number','trigger','action','note']
  const quote = value => '"'+String(value).replaceAll('"','""')+'"'
  const csv = [keys.join(','),...state.cues.map(c=>keys.map(k=>quote(c[k])).join(','))].join('\r\n')
  download(csv+'\r\n','text/csv;charset=utf-8','csv')
}
$('open').onclick = () => $('pick').click()
$('pick').onchange = async () => {
  const file = $('pick').files[0]
  if (!file) return
  $('pick').value=''
  try {
    const incoming = JSON.parse(await file.text())
    const {show,cues,nextCueId,calledCueIds,history}=incoming
    const ids = new Set(cues.map(c => c.id))
    if (!show.title || !cues.length || ids.size!==cues.length ||
        !cues.every(c=>['id','scene','department','number',...fields].every(k=>typeof c[k]==='string')) ||
        !(nextCueId===null || ids.has(nextCueId)) || !calledCueIds.every(id=>ids.has(id)) ||
        !Array.isArray(history) || ![...history,...(incoming.redo||[])].every(a=>ids.has(a.id)&&a.before&&a.after))
      throw Error()
    if ((state.history.length || drafts.size) && !confirm('Replace this rehearsal with '+show.title+'? Download your current show first to keep a copy.')) return
    state=incoming
    drafts.clear()
    persist(state)
    clearFilters()
    paint()
    fileDialog.close()
    showDesk()
    reveal(state.nextCueId)
    say('Opened '+state.show.title)
  } catch { $('fileError').textContent='Could not open this file. Choose a cue desk show JSON.' }
}
document.addEventListener('keydown', e=>{
  if (e.defaultPrevented || e.isComposing || e.keyCode===229 || editor.open || fileDialog.open || !state) return
  if (e.target.isContentEditable || e.target.matches('input,textarea,select')) {
    if (e.key==='Escape' && e.target===$('search') && !e.target.value) e.target.blur()
    return
  }
  if (e.altKey) return
  const key = e.key.toLowerCase()
  if (e.ctrlKey || e.metaKey) {
    if (key==='z' || key==='y') {
      e.preventDefault()
      if (!e.repeat) key==='y'||e.shiftKey ? redo() : undo()
    }
    return
  }
  if (e.shiftKey) return
  if (key==='escape' && phone.matches) showDesk()
  if (key==='g' && !document.body.classList.contains('browsing')) {
    e.preventDefault()
    if (!e.repeat) go()
  }
  if (key==='enter' && e.target===$('go') && e.repeat) e.preventDefault()
})
async function start() {
  try { state = JSON.parse(localStorage.getItem(storageKey)) } catch {}
  if (!state) {
    state = await (await fetch('./show.json')).json()
    persist(state)
  } else $('saved').innerHTML=icon('check')+'Saved locally'
  paint()
  reveal(state.nextCueId)
}
start()
