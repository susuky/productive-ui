'use strict';
const key = 'field-notes:v1', viewKey = 'field-notes:view:v1'
const $ = selector => document.querySelector(selector)
const clone = value => JSON.parse(JSON.stringify(value))
const audio = $('#recording')
const clamp = (n,low,high) => Math.min(Math.max(n,low),high)
const byId = id => session.regions.find(r => r.id === id)
const selected = () => byId(view.selectedId)
const duration = () => session.recording.durationMs
const fmt = t => '00:' + (t / 1000).toFixed(3).padStart(6,'0')
const editor = $('#editor')
let session, view, editing = null, statusTimer
let previewing = null, playbackFrame, deadline

function say(text) {
  const status = $('#status')
  status.textContent = text
  status.classList.add('show')
  clearTimeout(statusTimer)
  statusTimer = setTimeout(() => status.classList.remove('show'),2400)
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('class','icon')
  svg.setAttribute('aria-hidden','true')
  const ref = document.createElementNS(svg.namespaceURI,'use')
  ref.setAttribute('href','#i-' + name)
  svg.append(ref)
  return svg
}

function rowNode(tag,text,cls) {
  const n = document.createElement(tag)
  n.textContent = text
  if (cls) n.className = cls
  return n
}

function makeView(saved) {
  return {
    sessionId:session.sessionId,
    selectedId:byId(saved?.selectedId)?.id ?? session.regions[0]?.id ?? null,
    query:saved?.query ?? '',
    drafts:saved?.drafts ?? {},
    dialog:saved?.dialog ?? null
  }
}
function remember() { localStorage.setItem(viewKey,JSON.stringify(view)) }
function persist() {
  localStorage.setItem(key,JSON.stringify(session))
  remember()
}

function validRange(start,end) {
  return Number.isInteger(start) && Number.isInteger(end) && start >= 0 && start < end && end <= duration()
}

function matches(r,q) {
  return [r.id,r.label,r.note,...(r.tags || [])].join(' ').toLocaleLowerCase().includes(q)
}

function listRegions() {
  const q = $('#find').value.trim().toLocaleLowerCase()
  const matchesQuery = session.regions.filter(r => matches(r,q))
  const host = $('#regions')
  host.replaceChildren()
  $('#summary').textContent = q ? matchesQuery.length + '/' + session.regions.length : session.regions.length
  $('#add').classList.toggle('draft',!!view.drafts.new)
  $('#add').title = view.drafts.new ? 'Continue new region draft' : 'Add region at playhead'
  for (const r of matchesQuery) {
    const active = view.selectedId === r.id
    const card = rowNode('article','',active ? 'selected' : '')
    card.dataset.id = r.id
    card.setAttribute('aria-label',r.id + ' ' + r.label)
    const pick = rowNode('button','','pick')
    pick.setAttribute('aria-pressed',String(active))
    pick.title = 'Select ' + r.id + ' on waveform'
    const name = rowNode('span','','identity')
    name.append(rowNode('b',r.id),rowNode('strong',r.label))
    const start = rowNode('span',r.startMs,'ms')
    const end = rowNode('span',r.endMs,'ms')
    end.append(rowNode('small',' ms'))
    const tags = rowNode('span','','tags')
    if (r.tags?.length) tags.append(icon('tag'),rowNode('span',r.tags.join(', ')))
    pick.append(name,start,end,rowNode('span',r.note,'note'),tags)
    pick.setAttribute('aria-label','Select ' + r.id + ' ' + r.label + ', ' + r.startMs + ' to ' + r.endMs + ' milliseconds, ' + r.note)
    pick.onclick = event => {
      choose(r.id,true)
      const deck = $('#deck')
      if (event.detail && deck.getBoundingClientRect().top < 0) deck.scrollIntoView({block:'start'})
    }
    pick.onkeydown = event => {
      if (!['ArrowUp','ArrowDown'].includes(event.key)) return
      event.preventDefault()
      const sibling = event.key === 'ArrowUp' ? card.previousElementSibling : card.nextElementSibling
      sibling?.querySelector('button')?.click()
    }
    const actions = rowNode('div','','actions')
    const draft = !!view.drafts[r.id]
    for (const [title,action] of [
      ['Seek',() => {choose(r.id,false);seek(r.startMs);say('At ' + r.id + ' · ' + fmt(r.startMs))}],
      ['Edit',() => edit(r.id)],
      ['Delete',() => remove(r.id)]
    ]) {
      const btn = rowNode('button','')
      btn.append(icon(title.toLowerCase()))
      if (title === 'Edit') {
        btn.append(rowNode('span',draft ? 'Draft' : 'Edit'))
        btn.classList.toggle('draft',draft)
      }
      btn.title = draft && title === 'Edit' ? 'Edit draft for ' + r.id : title + ' ' + r.id
      btn.setAttribute('aria-label',btn.title)
      btn.addEventListener('click',action)
      actions.append(btn)
    }
    card.append(pick,actions)
    host.append(card)
  }
  if (!matchesQuery.length) {
    const empty = rowNode('p',q ? 'No matching regions.' : 'Add a region at the playhead.','empty')
    if (q) {
      const reset = rowNode('button','Clear search')
      reset.onclick = () => {$('#find').value = '';filter();$('#find').focus()}
      empty.append(reset)
    }
    host.append(empty)
  }
}

function filter() {
  view.query = $('#find').value
  listRegions()
  remember()
}

function render(recenter = false) {
  $('#session-title').textContent = session.title
  $('#meta').replaceChildren(rowNode('code',session.sessionId),rowNode('span',(session.recording.sampleRate / 1000) + ' kHz · ' + (session.recording.channels === 1 ? 'Mono' : 'Stereo')))
  $('#undo').disabled = !session.history.length
  const last = session.history.at(-1)
  $('#undo').title = last ? 'Undo ' + last.type + ' ' + last.id + ' (Ctrl or ⌘ + Z)' : 'Nothing to undo'
  $('#find').value = view.query
  listRegions()
  if (recenter) frameSelection()
  drawWave()
  transport()
}

function choose(id,focus = false,center = true) {
  if (!byId(id)) return
  if (previewing && previewing.id !== id) stopPreview()
  view.selectedId = id
  remember()
  if (center) frameSelection()
  drawWave()
  transport()
  const rows = document.querySelectorAll('#regions article')
  for (const row of rows) {
    const active = row.dataset.id === id
    row.classList.toggle('selected',active)
    const button = row.querySelector('.pick')
    button.setAttribute('aria-pressed',String(active))
    if (focus && active) button.focus()
  }
}

function replaceRegion(id,changes) {
  const i = session.regions.findIndex(r => r.id === id)
  const before = session.regions[i]
  const after = {...before,...changes}
  if (!validRange(after.startMs,after.endMs) || !after.label.trim()) return false
  if (Object.keys(changes).every(k => before[k] === after[k])) return true
  session.regions[i] = after
  session.history.push({type:'edit',id,before:clone(before),after:clone(after)})
  // Keep typed corrections and refresh any untouched draft fields after a drag.
  const draft = view.drafts[id]
  if (draft) for (const k of ['startMs','endMs']) {
    if (draft[k] === String(before[k])) draft[k] = String(after[k])
  }
  return true
}

function moveRegion(id,startMs,endMs) {
  if (!replaceRegion(id,{startMs,endMs})) return
  view.selectedId = id
  persist()
  render()
  say(id + ' · ' + startMs + '–' + endMs + ' ms')
}

function remove(id) {
  stopPreview()
  const index = session.regions.findIndex(r => r.id === id)
  const [before] = session.regions.splice(index,1)
  session.history.push({type:'delete',id,index,before:clone(before)})
  delete view.drafts[id]
  if (view.selectedId === id) view.selectedId = session.regions[Math.min(index,session.regions.length-1)]?.id ?? null
  persist()
  render(true)
  $('#undo').focus({preventScroll:true})
  say('Deleted ' + id + ' · Undo to restore')
}

function undo() {
  const change = session.history.pop()
  if (!change) return
  stopPreview()
  if (change.type === 'edit') {
    const i = session.regions.findIndex(r => r.id === change.id)
    if (i >= 0) session.regions[i] = clone(change.before)
  } else if (change.type === 'delete') session.regions.splice(change.index,0,clone(change.before))
  else if (change.type === 'add') {
    session.regions = session.regions.filter(r => r.id !== change.id)
    delete view.drafts[change.id]
  }
  view.selectedId = byId(change.id)?.id ?? selected()?.id ?? session.regions[0]?.id ?? null
  persist()
  render(true)
  say('Undid ' + change.type + ' ' + change.id)
}

let originalForm
function fields() {
  return {label:$('#label').value,startMs:$('#start').value,endMs:$('#end').value,note:$('#note').value}
}

function edit(id) {
  stopPreview()
  editing = id
  if (id) choose(id)
  const r = byId(id)
  const t = Math.min(duration()-1,Math.floor(audio.currentTime*1000))
  $('#edit-title').textContent = r ? 'Edit ' + id : 'Add region'
  originalForm = {label:r?.label ?? '',startMs:String(r?.startMs ?? t),endMs:String(r?.endMs ?? Math.min(duration(),t+1000)),note:r?.note ?? ''}
  const current = view.drafts[id ?? 'new'] ?? originalForm
  $('#label').value = current.label
  $('#start').value = current.startMs
  $('#end').value = current.endMs
  $('#note').value = current.note
  $('#error').textContent = ''
  view.dialog = id ?? 'new'
  remember()
  editor.showModal()
  $('#label').focus()
}

$('#form').oninput = () => {
  const key = editing ?? 'new'
  const data = fields()
  if (Object.keys(data).some(k => data[k] !== originalForm[k])) view.drafts[key] = data
  else delete view.drafts[key]
  $('#error').textContent = ''
  remember()
}

function closeEditor(discard) {
  const key = editing ?? 'new'
  if (discard) delete view.drafts[key]
  view.dialog = null
  editor.close()
  remember()
  listRegions()
  if (view.drafts[key]) say('Draft kept · ' + (editing || 'New region'))
  if (editing) document.querySelector('article.selected .actions button:nth-child(2)')?.focus({preventScroll:true})
  else $('#add').focus({preventScroll:true})
}

$('#cancel').onclick = () => closeEditor(true)
$('#close').onclick = () => closeEditor(false)
editor.oncancel = e => {e.preventDefault();closeEditor(false)}
$('#form').onsubmit = e => {
  e.preventDefault()
  const startMs = $('#start').valueAsNumber, endMs = $('#end').valueAsNumber
  const label = $('#label').value.trim(), note = $('#note').value
  if (!label || !validRange(startMs,endMs)) {
    $('#error').textContent = !label ? 'Enter a label.' : 'Use whole milliseconds from 0 to 20000. Start must be earlier than end.'
    return
  }
  let id = editing
  if (id) replaceRegion(id,{label,startMs,endMs,note})
  else {
    let n = 1
    do {id = 'R' + String(n++).padStart(2,'0')} while (byId(id))
    const after = {id,label,startMs,endMs,note,tags:[]}
    session.regions.push(after)
    session.history.push({type:'add',id,after:clone(after)})
  }
  view.selectedId = id
  closeEditor(true)
  persist()
  render(true)
  say('Saved ' + id)
  const target = document.querySelector('article.selected .pick') || $('#preview')
  target.focus({preventScroll:true})
}

function download(name,text,type) {
  const a = document.createElement('a')
  const url = URL.createObjectURL(new Blob([text],{type}))
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url),1000)
}

$('#find').oninput = filter
$('#add').onclick = () => edit(null)
$('#undo').onclick = undo
$('#save').onclick = () => {
  const portable = {...session,fieldNotesView:{selectedId:view.selectedId,drafts:view.drafts}}
  download('field-notes.json',JSON.stringify(portable,null,2)+'\n','application/json')
  say('Saved session · ' + session.regions.length + ' regions')
}
$('#csv').onclick = () => {
  const columns = ['id','label','startMs','endMs','note']
  const quote = value => /[",\r\n]/.test(value) ? '"' + String(value).replaceAll('"','""') + '"' : value
  const lines = session.regions.map(r => columns.map(c => quote(r[c])).join(','))
  download('field-notes.csv',[columns.join(','),...lines].join('\r\n')+'\r\n','text/csv;charset=utf-8')
  say('Exported CSV · ' + session.regions.length + ' regions')
}
$('#open').onclick = () => $('#file').click()
$('#file').onchange = async e => {
  const f = e.target.files[0]
  if (!f) return
  try {
    const {fieldNotesView,...incoming} = JSON.parse(await f.text())
    if (incoming.recording?.durationMs !== 20000 || !Array.isArray(incoming.regions) || !Array.isArray(incoming.history) ||
      incoming.regions.some(r => !r.id || !r.label?.trim() || !validRange(r.startMs,r.endMs)) ||
      new Set(incoming.regions.map(r => r.id)).size !== incoming.regions.length) throw Error('Invalid session')
    stopPreview()
    audio.pause()
    audio.currentTime = 0
    session = incoming
    view = makeView(fieldNotesView)
    persist()
    render(true)
    say('Opened ' + f.name)
  } catch {
    say('Open a Field Notes JSON session with valid regions.')
  }
  e.target.value = ''
}

function transport() {
  const r = selected(), fullPlaying = !audio.paused && !previewing
  $('#play').firstElementChild.replaceWith(icon(fullPlaying ? 'pause' : 'play'))
  const label = fullPlaying ? 'Pause recording' : 'Play recording'
  $('#play').setAttribute('aria-label',label)
  $('#play').title = label + ' (Space)'
  $('#preview').disabled = !r
  $('#preview').classList.toggle('running',!!previewing)
  $('#preview').firstElementChild.replaceWith(icon(previewing ? 'stop' : 'preview'))
  $('#preview-name').textContent = (previewing ? 'Stop ' : 'Preview ') + (r?.id ?? '')
  $('#preview').title = r ? (previewing ? 'Stop ' : 'Preview ') + r.label + ' · ' + r.startMs + '–' + r.endMs + ' ms' : 'Select a region'
  showCursor()
}

function stopPreview(atEnd = false) {
  if (!previewing) return
  const end = previewing.endMs
  previewing = null
  clearTimeout(deadline)
  audio.pause()
  if (atEnd) audio.currentTime = end / 1000
  transport()
}

function checkPreview() {
  clearTimeout(deadline)
  if (!previewing || audio.paused) return
  const left = previewing.endMs - audio.currentTime * 1000
  if (left <= 0) stopPreview(true)
  else deadline = setTimeout(checkPreview, Math.max(1,left / audio.playbackRate))
}

function tick() {
  cancelAnimationFrame(playbackFrame)
  if (previewing && audio.currentTime*1000 >= previewing.endMs) stopPreview(true)
  showCursor(!audio.paused)
  if (!audio.paused) playbackFrame = requestAnimationFrame(tick)
}

function seek(ms) {
  stopPreview()
  audio.currentTime = clamp(ms,0,duration()) / 1000
  showCursor(true)
}

async function play() {
  try { await audio.play() }
  catch (e) {if (e.name !== 'AbortError') {stopPreview();say('Playback failed. Try Play again.')}}
}

function togglePlayback() {
  if (previewing) stopPreview()
  if (audio.paused) {
    if (audio.ended || audio.currentTime * 1000 >= duration()) audio.currentTime = 0
    play()
  } else audio.pause()
}

$('#play').onclick = togglePlayback
$('#rewind').onclick = () => seek(0)
$('#preview').onclick = () => {
  if (previewing) return stopPreview()
  const r = selected()
  if (!r) return
  audio.pause()
  frameSelection()
  drawWave()
  audio.currentTime = r.startMs / 1000
  previewing = clone(r)
  transport()
  play()
}
audio.onplay = () => {if (session) {transport();tick()}}
audio.onplaying = checkPreview
audio.onratechange = checkPreview
audio.onpause = () => {
  if (!session || !audio.paused) return
  if (previewing) stopPreview(audio.ended)
  transport()
}
audio.ontimeupdate = () => {if (session) showCursor()}
audio.onseeked = () => {if (session) {showCursor(true);checkPreview()}}
document.addEventListener('keydown',e => {
  if (editor.open || e.target.matches('input,textarea,select,audio') || !session) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    e.preventDefault()
    undo()
  } else if (e.code === 'Space' && !e.target.closest('button')) {
    e.preventDefault()
    togglePlayback()
  }
})

document.addEventListener('DOMContentLoaded',async () => {
  const saved = localStorage.getItem(key)
  const [data,peaks] = await Promise.all([
    saved ? JSON.parse(saved) : fetch('session.json').then(response => response.json()),
    fetch('waveform.json').then(response => response.json())
  ])
  session = data
  const prior = JSON.parse(localStorage.getItem(viewKey) || 'null')
  view = makeView(prior?.sessionId === session.sessionId ? prior : null)
  initWave(peaks)
  persist()
  render(true)
  if (view.dialog === 'new' || byId(view.dialog)) edit(view.dialog === 'new' ? null : view.dialog)
})
