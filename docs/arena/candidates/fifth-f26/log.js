'use strict'

const sample = {
  meters: [{"id":"H1","name":"House"}, {"id":"G1","name":"Garden studio"}],
  readings: [
    {"id":"h-1","meterId":"H1","at":"2026-05-01T07:30","kWh":8433.02,"note":"Spring check"},
    {"id":"h-2","meterId":"H1","at":"2026-05-02T07:30","kWh":8442.02,"note":""},
    {"id":"h-3","meterId":"H1","at":"2026-05-03T07:30","kWh":8450.82,"note":""},
    {"id":"h-4","meterId":"H1","at":"2026-05-04T07:30","kWh":8460.42,"note":"Laundry"},
    {"id":"h-5","meterId":"H1","at":"2026-05-06T07:30","kWh":8478.42,"note":"Away Tuesday"},
    {"id":"h-6","meterId":"H1","at":"2026-05-07T07:30","kWh":8519.42,"note":"Car charged"},
    {"id":"h-7","meterId":"H1","at":"2026-05-08T07:30","kWh":8528.32,"note":""},
    {"id":"g-1","meterId":"G1","at":"2026-05-01T07:30","kWh":248.522,"note":""},
    {"id":"g-2","meterId":"G1","at":"2026-05-03T07:30","kWh":249.789,"note":"Weekend"},
    {"id":"g-3","meterId":"G1","at":"2026-05-06T17:00","kWh":254.711,"note":"Sewing class"}
  ]
}
const key = 'meter-log-v1'
const byId = id => document.getElementById(id)
const statusLine = byId('status')
const editor = byId('editor')
const target = byId('target')
const meter = byId('meter')
const replace = byId('replace')
const records = byId('entries')
const check = byId('check')
const method = byId('method')
const undo = byId('undo')
const redo = byId('redo')
const at = byId('at')
const total = byId('total')
const note = byId('note')
const files = byId('files')
const error = byId('error')
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
let saved = localStorage.getItem(key)
let book = JSON.parse(saved) ?? sample
let selected = book.meters[0]?.id
let reviewing = false
let previous, nextChange, editing, incoming
let editButtons = new Map()

function make(name, className, text) {
  const node = document.createElement(name)
  node.className = className
  if (text != null) node.textContent = text
  return node
}
const span = (type, text) => make('span', type, text)
const countOf = (n, noun) => n + ' ' + noun + (n === 1 ? '' : 's')
const day = stamp => Number(stamp.slice(8, 10)) + ' ' + months[+stamp.slice(5, 7) - 1] + ' ' + stamp.slice(0, 4)
const time = stamp => stamp.slice(11)
const when = stamp => day(stamp) + ' · ' + time(stamp)
const fixed = milli => (milli / 1000).toFixed(3)
const average = milli => milli > 0 && milli < 1 ? '<0.001' : fixed(Math.round(milli))
function duration(minutes) {
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor(minutes / 60) % 24
  const mins = minutes % 60
  if (!hours && !mins) return countOf(days, 'day')
  if (!days && !mins) return countOf(hours, 'hour')
  if (!days && !hours) return mins + ' min'
  return [days && days + 'd', hours && hours + 'h', mins && mins + 'm'].filter(Boolean).join(' ')
}

// Integer Wh avoids rounding a small difference between large cumulative totals.
// Interpret both local timestamps on the same wall clock, independent of the browser's zone.
function interval(a, b) {
  const minutes = (Date.parse(b.at + 'Z') - Date.parse(a.at + 'Z')) / 60000
  const used = Math.round(b.kWh * 1000) - Math.round(a.kWh * 1000)
  return { used, minutes, rate: used * 1440 / minutes }
}
function timeline(id) {
  const rows = book.readings.filter(r => r.meterId === id).sort((a, b) => a.at.localeCompare(b.at))
  const pairs = rows.map((row, i) => i === 0 ? {row} :
    { row, from:rows[i-1], ...interval(rows[i-1], row) })
  const positive = pairs.map(p => p.rate).filter(r => r > 0).sort((a,b) => a - b)
  const mid = Math.floor(positive.length / 2)
  const median = positive.length ? (positive[mid] + positive[Math.floor((positive.length-1)/2)]) / 2 : 0
  for (const p of pairs) {
    if (p.used < 0) p.flag = 'drop'
    else if (p.used > 0 && positive.length >= 3) {
      if (p.rate >= 2 * median) p.flag = 'high'
      if (p.rate <= median / 2) p.flag = 'low'
    }
  }
  return { pairs:pairs.reverse(), median, max:positive.at(-1) || 0 }
}
function choices(select, id) {
  select.replaceChildren(...book.meters.map(m => new Option(m.id + ' · ' + m.name, m.id)))
  select.value = id ?? ''
}
function dailyCell(cell, pair, stats) {
  const { rate, flag } = pair
  if (flag === 'drop') {
    cell.append(span('flag', '↓ Total fell'), span('detail', 'Check both readings'))
    return
  }
  const line = span('comparison')
  const track = span('track')
  track.setAttribute('aria-hidden','true')
  const bar = span('bar')
  bar.style.width = (stats.max ? 100 * rate / stats.max : 0) + '%'
  track.append(bar)
  const value = span('rate', average(rate))
  value.append(span('unit', ' kWh/day'))
  line.append(track, value)
  cell.append(line)
  if (flag) {
    const ratio = rate / stats.median
    const multiple = ratio < .1 ? '<0.1' : ratio.toFixed(1)
    cell.append(span('flag', (flag === 'high' ? '↑ High' : '↓ Low') + ' · ' + multiple + '× median'))
  } else if (!rate) cell.append(span('detail', 'No change'))
}
function readingRow(pair, stats) {
  const {row, from, used, minutes, flag} = pair
  const tr = make('tr',flag || '')
  const stamp = make('time','date')
  stamp.dateTime = row.at
  stamp.append(span('day',day(row.at)),span('clock',time(row.at)))
  const read = make('td','read')
  read.append(stamp)
  if (from) read.append(span('detail since','From ' + when(from.at)))
  const amount = make('td','amount total')
  amount.append(span('unit','Total '),span('digits',row.kWh.toFixed(3)))
  const usage = make('td','amount used')
  const daily = make('td','daily')
  if (from) {
    const value = span('value', used < 0 ? '−' + fixed(-used) : fixed(used))
    value.append(span('unit',' kWh'))
    const howLong = span('detail', 'in ' + duration(minutes))
    if (used >= 0) howLong.prepend(span('unit','used '))
    usage.append(value, howLong)
    dailyCell(daily, pair, stats)
  } else {
    usage.append(span('first','First reading'))
    daily.append(span('dash','—'))
  }
  const notes = make('td','notes',row.note)
  const action = make('td','action')
  const button = make('button','edit')
  button.type = 'button'
  button.innerHTML = '<svg aria-hidden="true"><use href="#pencil"/></svg><span>Edit</span>'
  button.setAttribute('aria-label','Edit ' + row.at.replace('T',' '))
  button.onclick = () => showEntry(row)
  action.append(button)
  editButtons.set(row.id,button)
  tr.append(read,amount,usage,daily,notes,action)
  return tr
}
function draw(revealId) {
  choices(meter, selected)
  meter.disabled = !book.meters.length
  if (meter.disabled) meter.add(new Option('No meters yet',''))
  byId('activeMeter').textContent = meter.selectedOptions[0].text
  undo.disabled = !previous
  undo.title = previous ? 'Undo ' + previous.label : ''
  redo.hidden = !nextChange
  redo.title = nextChange ? 'Redo ' + nextChange.label : ''
  const stats = timeline(selected)
  const { pairs, median, max } = stats
  const flagged = pairs.filter(pair=>pair.flag)
  if (!flagged.length || (revealId && !flagged.some(p=>p.row.id===revealId))) reviewing = false
  const visible = reviewing ? flagged : pairs
  byId('count').textContent = reviewing ? flagged.length + ' of ' + countOf(pairs.length,'reading') : countOf(pairs.length,'reading')
  check.hidden = !flagged.length
  check.lastElementChild.textContent = reviewing ? 'Show all (' + pairs.length + ')' : flagged.length + ' to check'
  check.title = reviewing ? 'Show all readings' : 'Show only high, low or falling readings'
  byId('reference').textContent = median ? 'Median ' + average(median) + ' kWh/day' : 'How to read usage'
  method.classList.toggle('hasMedian',!!median)
  method.title = 'How usage and checks are calculated'
  byId('scale').textContent = median ? 'On this meter the vertical mark is the median, ' +
    average(median) + ' kWh/day. Full width is ' + average(max) + ' kWh/day.' : ''
  byId('records').hidden = !pairs.length
  byId('empty').hidden = !!pairs.length
  byId('empty').textContent = selected ? 'No readings yet. Add the first reading for this meter.' : 'Add a reading to start a new meter.'
  records.classList.toggle('review',reviewing)
  records.style.setProperty('--median', (max ? 100 * median/max : 0) + '%')
  records.classList.toggle('hasMedian',!!median)
  editButtons = new Map()
  records.replaceChildren(...visible.map(p=>readingRow(p,stats)))
}
function message(text,failed=false) {
  statusLine.classList.toggle('failure',failed)
  statusLine.textContent = text
}
function focusReading(id) {
  const button = editButtons.get(id)
  if (button) {
    button.focus({preventScroll:true})
    const row = button.closest('tr')
    const rect = row.getBoundingClientRect()
    if (rect.top < document.querySelector('header').getBoundingClientRect().bottom || rect.top > innerHeight-100)
      row.scrollIntoView({block:'center'})
    button.scrollIntoView({block:'nearest'})
    row.classList.add('changed')
  } else (meter.disabled ? byId('add') : meter).focus()
}
function snapshot(label, focusId) {
  return { book, selected, reviewing, label, focusId }
}
function persist(next,problem) {
  try {
    const serialized = JSON.stringify(next)
    localStorage.setItem(key,serialized)
    saved = serialized
    return true
  } catch {
    problem.textContent = 'Could not save locally. Free some browser storage and try again.'
    if (problem===statusLine) problem.classList.add('failure')
    problem.scrollIntoView({block:'nearest'})
    return false
  }
}
function commit(next, meterId, label, result, newFocus, oldFocus, problem=error) {
  if (!persist(next,problem)) return
  previous = {...snapshot(label, oldFocus), otherFocus:newFocus}
  nextChange = undefined
  book = next
  if (meterId !== selected || problem !== error) reviewing = false
  selected = meterId
  if (editor.open) editor.close()
  if (replace.open) replace.close()
  draw(newFocus)
  message(result)
  focusReading(newFocus)
}
function restore(isUndo) {
  const change = isUndo ? previous : nextChange
  if (!change || !persist(change.book,statusLine)) return
  const reverse = {...snapshot(change.label,change.otherFocus),otherFocus:change.focusId}
  previous = isUndo ? undefined : reverse
  nextChange = isUndo ? reverse : undefined
  ;({book,selected,reviewing} = change)
  draw(change.focusId)
  message((isUndo ? 'Undid ' : 'Redid ') + change.label + '.')
  focusReading(change.focusId)
}
// Refresh the data behind a draft without replacing unsaved fields.
function refreshBook() {
  const latest = localStorage.getItem(key)
  if (latest === saved) return
  saved = latest
  book = JSON.parse(latest) ?? sample
  previous = nextChange = undefined
  if (!book.meters.some(m=>m.id===selected)) selected = book.meters[0]?.id
  draw()
  if (editor.open) preview()
  message('Log updated in another tab.')
}
window.addEventListener('storage',event=>{
  if (event.key===key) refreshBook()
})
function write(action) {
  function apply() {
    refreshBook()
    if (editor.open && editing) {
      const current = book.readings.find(r=>r.id===editing.id)
      if (!current) {
        error.textContent = 'Another tab removed this reading. Copy your changes before closing.'
        return
      }
      if (['meterId','at','kWh','note'].some(k=>current[k]!==editing[k])) {
        editing = current
        error.textContent = 'Another tab saved ' + current.meterId + ' · ' + when(current.at) +
          ' · ' + current.kWh.toFixed(3) + ' kWh' + (current.note ? ' · ' + current.note : '') +
          '. Cancel to keep that version or repeat your action to change it.'
        error.scrollIntoView({block:'nearest'})
        return
      }
    }
    action()
  }
  // Web Locks serialize simultaneous submissions where supported.
  if (navigator.locks) return navigator.locks.request(key,apply)
  apply()
}
undo.onclick = () => write(()=>restore(true))
redo.onclick = () => write(()=>restore(false))
meter.onchange = () => {
  selected = meter.value
  reviewing = false
  message('')
  draw()
}
check.onclick = () => {
  reviewing = !reviewing
  message('')
  draw()
}
method.onclick = () => byId('explanation').showModal()
function showEntry(row) {
  editing = row
  byId('title').textContent = row ? 'Edit reading' : 'Add reading'
  byId('remove').hidden = !row
  error.textContent = ''
  choices(target, selected)
  target.add(new Option('New meter…',''))
  byId('newName').value = byId('newId').value = ''
  const now = new Date()
  at.value = row?.at ?? new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0,16)
  total.value = row?.kWh ?? ''
  note.value = row?.note ?? ''
  target.onchange()
  editor.showModal()
  editor.scrollTop = 0
}
byId('add').onclick = () => showEntry()
byId('cancel').onclick = () => editor.close()
target.onchange = () => {
  byId('newMeter').hidden = !!target.value
  byId('newId').required = byId('newName').required = !target.value
  preview()
}
function neighbors(id,stamp) {
  let before, after, duplicate
  for (const r of book.readings) {
    if (r.meterId !== id || r.id === editing?.id) continue
    if (r.at === stamp) duplicate = r
    if (r.at < stamp && (!before || before.at < r.at)) before = r
    if (r.at > stamp && (!after || after.at > r.at)) after = r
  }
  return {before,after,duplicate}
}
function preview() {
  byId('stampText').textContent = at.value ? when(at.value) : ''
  const box = byId('preview')
  box.replaceChildren()
  if (!at.value || !at.validity.valid) return
  const {before,after,duplicate} = neighbors(target.value,at.value)
  if (duplicate) {
    box.append(span('failure','This meter already has a reading at that time.'))
    return
  }
  if (!before && !after) {
    box.append(span('detail','First reading for this meter.'))
    return
  }
  const draft = {at:at.value,kWh:total.valueAsNumber}
  for (const row of [before,after]) {
    if (!row) continue
    const line = span('neighbor')
    const endpoint = span('endpoint',(row===before?'From ':'To ') + when(row.at))
    endpoint.append(span('detail','Total ' + row.kWh.toFixed(3) + ' kWh'))
    line.append(endpoint)
    if (total.value && total.validity.valid) {
      const {used,minutes} = row===before ? interval(row,draft) : interval(draft,row)
      const change = span('estimate' + (used<0?' failure':''), (used<0?'Drop ':'') + fixed(Math.abs(used)) + ' kWh')
      change.append(span('detail',(used<0?'Check totals':'used in ' + duration(minutes))))
      line.append(change)
    }
    box.append(line)
  }
}
byId('remove').onclick = () => write(()=>{
  const readings = book.readings.filter(r=>r.id!==editing.id)
  const {before,after} = neighbors(editing.meterId,editing.at)
  const name = editing.meterId + ' · ' + when(editing.at)
  commit({...book,readings},selected,'deletion of ' + name,'Deleted ' + name + '.',after?.id ?? before?.id,editing.id)
})
byId('entry').oninput = event => {
  error.textContent = ''
  if (event.target===total || event.target===at) preview()
}
byId('entry').onsubmit = event => {
  event.preventDefault()
  write(saveEntry)
}
function saveEntry() {
  if (target.value && !book.meters.some(m=>m.id===target.value)) {
    error.textContent = 'Another tab removed this meter. Choose a different meter.'
    return
  }
  const meterId = target.value || byId('newId').value.trim()
  let meters = book.meters
  if (!target.value) {
    const name = byId('newName').value.trim()
    if (!name || !meterId) {
      error.textContent = 'Enter a meter ID and name.'
      return
    }
    if (meters.some(m=>m.id===meterId)) {
      error.textContent = 'That meter ID is in use.'
      return
    }
    meters = [...meters,{id:meterId,name}]
  }
  if (neighbors(meterId,at.value).duplicate) {
    error.textContent = 'Choose a different minute for this meter.'
    return
  }
  let sequence = book.readings.length+1
  while (book.readings.some(r=>r.id==='r-'+sequence)) sequence++
  const id = editing?.id ?? 'r-'+sequence
  const row = {...editing,id,meterId,at:at.value,kWh:total.valueAsNumber,note:note.value}
  if (editing && note.value===editing.note.replace(/\r\n?/g,'\n')) row.note = editing.note
  if (editing && ['meterId','at','kWh','note'].every(k=>row[k]===editing[k])) {
    editor.close()
    return
  }
  const readings = editing ? book.readings.map(r=>r.id===id?row:r) : [...book.readings,row]
  const name = meterId + ' · ' + when(row.at)
  commit({...book,meters,readings},meterId,(editing?'edit to ':'addition of ')+name,
    'Saved locally · ' + name + ' · ' + row.kWh.toFixed(3) + ' kWh',id,editing?.id)
}
function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
byId('backup').onclick = () => download('meter-log.json', JSON.stringify(book, null, 2), 'application/json')
byId('csv').onclick = () => {
  const lines = ['meterId,meterName,readingId,at,kWh,note']
  for (const r of book.readings) {
    const m = book.meters.find(m => m.id === r.meterId)
    const fields = [m.id, m.name, r.id, r.at, r.kWh.toFixed(3), r.note]
    lines.push(fields.map(x => '"' + x.replaceAll('"', '""') + '"').join(','))
  }
  download('meter-log.csv', lines.join('\r\n'), 'text/csv')
}

function validBook(data) {
  if (!Array.isArray(data.meters) || !Array.isArray(data.readings)) return false
  const text = s => typeof s === 'string' && s.trim()
  const unique = rows => rows.every(r => text(r.id)) && new Set(rows.map(r => r.id)).size === rows.length
  if (!unique(data.meters) || !unique(data.readings) || !data.meters.every(m => text(m.name))) return false
  const times = new Set()
  for (const r of data.readings) {
    if (!data.meters.some(m => m.id === r.meterId) || typeof r.note !== 'string') return false
    if (!Number.isFinite(r.kWh) || r.kWh < 0 || Number(r.kWh.toFixed(3)) !== r.kWh) return false
    if (typeof r.at !== 'string' || r.at.length !== 16 ||
        new Date(r.at + 'Z').toISOString().slice(0, 16) !== r.at) return false
    const readingTime = r.meterId + '/' + r.at
    if (times.has(readingTime)) return false
    times.add(readingTime)
  }
  return true
}
byId('open').onclick = () => byId('file').click()
byId('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  try {
    incoming = JSON.parse(await file.text())
    if (!validBook(incoming)) throw Error('Invalid log')
    byId('incoming').textContent = incoming.meters.length + ' meters, ' + incoming.readings.length + ' readings.'
    replace.returnValue = ''
    byId('importError').textContent = ''
    replace.showModal()
  } catch {
    statusLine.textContent = 'Could not open this meter log. Check the JSON file.'
  }
}
replace.querySelector('form').onsubmit = event => {
  if (event.submitter.value !== 'replace') return
  event.preventDefault()
  write(()=>commit(incoming,incoming.meters[0]?.id,'log replacement','Log opened and saved locally.',undefined,undefined,byId('importError')))
}
function collapseFiles() {
  if (files.getAttribute('aria-expanded')==='true') {
    files.setAttribute('aria-expanded','false')
    files.focus()
  }
}
files.onclick = () => files.setAttribute('aria-expanded',String(files.getAttribute('aria-expanded')!=='true'))
document.addEventListener('click',event=>{
  if (!files.contains(event.target)) {
    if (byId('fileActions').contains(event.target)) collapseFiles()
    else files.setAttribute('aria-expanded','false')
  }
})
document.addEventListener('focusin',event=>{
  if (!event.target.closest('.fileTools')) files.setAttribute('aria-expanded','false')
})
document.addEventListener('keydown',event=>{
  if (event.key==='Escape') collapseFiles()
  if (event.defaultPrevented || event.isComposing || document.querySelector('dialog[open]') ||
      event.target.closest('input,select,textarea') || ![event.ctrlKey,event.metaKey].some(Boolean) || event.altKey) return
  const key = event.key.toLowerCase()
  if (key==='z' || key==='y') {
    event.preventDefault()
    write(()=>restore(key==='z'&&!event.shiftKey))
  }
})
draw()
