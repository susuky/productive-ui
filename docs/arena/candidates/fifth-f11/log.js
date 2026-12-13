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
const historyBack = [], historyForward = []
let book = JSON.parse(localStorage.getItem(key)) ?? sample
let selected = book.meters[0]?.id
let checking = false
let editing, incoming
const total = byId('total'), when = byId('at')
const dates = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'})

function date(at) {
  return dates.format(new Date(at + 'Z'))
}
function stamp(at) {
  return date(at) + ' ' + at.slice(11)
}
function duration(minutes) {
  const days = Math.floor(minutes / 1440), hours = Math.floor(minutes % 1440 / 60), mins = minutes % 60
  return [days && days + (days === 1 ? ' day' : ' days'), hours && hours + ' h', mins && mins + ' min'].filter(Boolean).join(' ')
}

// Compare property clock minutes without applying the browser's time zone.
// Subtract in whole Wh. Round only for display, including half Wh/day.
function interval(a, b) {
  const minutes = (Date.parse(b.at + 'Z') - Date.parse(a.at + 'Z')) / 60000
  const wh = Math.round(b.kWh * 1000) - Math.round(a.kWh * 1000)
  return {wh, minutes, daily:wh * 1440 / minutes}
}
function kWh(wh) {
  if (wh > 0 && wh < .5) return '<0.001'
  return (Math.round(wh) / 1000).toFixed(3)
}
function compare(rows) {
  rows.sort((a,b) => b.at.localeCompare(a.at))
  const items = rows.map((row,i) => {
    const start = rows[i+1]
    return {row, start, ...(start && interval(start, row))}
  })
  const rates = items.map(i => i.daily).filter(n => n > 0).sort((a,b) => a-b)
  const n = rates.length
  const median = n < 3 ? null : (rates[Math.floor(n/2)] + rates[Math.floor((n-1)/2)]) / 2
  for (const i of items) {
    if (i.wh < 0) i.flag = 'Drop'
    else if (median && i.daily >= median * 2) i.flag = 'High'
    else if (median && i.daily > 0 && i.daily <= median / 2) i.flag = 'Low'
  }
  return {items, median, max:rates.at(-1), count:items.filter(i => i.flag).length}
}

function element(tag, cls, text) {
  const el = document.createElement(tag)
  el.className = cls
  if (text != null) el.textContent = text
  return el
}

function choices(select, id, data) {
  select.replaceChildren(...book.meters.map(m => {
    const count = data && m.id !== id && data.get(m.id).count
    return new Option(m.id + ' · ' + m.name + (count ? '  (' + count + ' to check)' : ''), m.id)
  }))
  select.value = id ?? ''
  select.title = select.selectedOptions[0]?.text ?? ''
}

function editButton(row, start = false) {
  const button = element('button',start ? 'editStart' : 'editReading', start ? 'Edit start' : 'Edit')
  button.setAttribute('aria-label', button.textContent + ' ' + row.at.replace('T',' '))
  button.onclick = () => showEntry(row)
  return button
}

function reading(item, stats) {
  const {row, start, wh, minutes, daily, flag} = item
  const tr = element('tr',flag ? 'flagged ' + flag.toLowerCase() : '')
  tr.dataset.reading = row.id
  const cell = cls => {
    const td = tr.insertCell()
    td.className = cls
    return td
  }
  const time = element('time','',date(row.at))
  time.dateTime = row.at
  time.append(' ',element('span','clock',row.at.slice(11)))
  cell('time').append(time)
  cell('amount').append(row.kWh.toFixed(3),element('span','mobile',' kWh total'))
  const used = cell('usage'), pace = cell('pace')
  let emphasis
  if (!start) {
    used.append(element('span','first','First reading'))
  } else {
    const value = element('strong','quantity', kWh(wh))
    value.append(element('span','mobile',' kWh'))
    const since = 'From ' + stamp(start.at) + ' · ' + start.kWh.toFixed(3) + ' kWh'
    used.title = since
    used.append(value,element('small','elapsed','in ' + duration(minutes)),element('span','sr',since))
    const track = element('span','track')
    track.setAttribute('aria-hidden','true')
    if (wh < 0) {
      pace.append(element('span','badge','Drop'),element('span','reason','Check totals'))
    } else {
      const bar = element('span','bar')
      bar.style.width = (stats.max ? daily/stats.max * 100 : 0) + '%'
      track.append(bar)
      if (stats.median) {
        const mark = element('span','mark')
        mark.style.left = (stats.median / stats.max * 100) + '%'
        track.append(mark)
      }
      const rate = element('span','rate', kWh(daily))
      rate.append(element('span','mobile',' kWh/day'))
      pace.append(track, rate)
      if (flag) {
        const ratio = daily / stats.median
        const multiple = (ratio < .05 ? '<0.1' : ratio.toFixed(1)) + '×'
        const badge = element('span','badge',flag + ' · ' + multiple)
        badge.title = multiple + ' the median daily use'
        emphasis = badge
      }
      if (wh === 0) emphasis = element('span','badge flat','Flat')
    }
  }
  const note = cell('notes')
  if (emphasis) note.append(emphasis)
  if (row.note) note.append(row.note)
  if (checking && start) {
    const context = element('div','prior')
    context.append(element('span','','From ' + stamp(start.at) + ' · ' + start.kWh.toFixed(3) + ' kWh'),editButton(start,true))
    note.append(context)
  }
  cell('edit').append(editButton(row))
  return tr
}

function draw() {
  const rows = new Map(book.meters.map(m => [m.id,[]]))
  for (const row of book.readings) rows.get(row.meterId).push(row)
  const data = new Map()
  for (const [meterId,list] of rows) data.set(meterId,compare(list))
  choices(meter, selected, data)
  meter.disabled = !book.meters.length
  if (meter.disabled) meter.add(new Option('No meters',''))
  const stats = data.get(selected) ?? compare([])
  const {items, median, count} = stats
  checking = checking && !!count
  const all = byId('all'), check = byId('check')
  all.textContent = count ? 'All ' + items.length : items.length + (items.length === 1 ? ' reading' : ' readings')
  all.disabled = !count
  check.hidden = !count
  check.querySelector('span').textContent = count + ' to check'
  check.setAttribute('aria-pressed', String(checking))
  all.setAttribute('aria-pressed', String(!checking))
  const reference = byId('median')
  if (median) reference.replaceChildren('Median ' + kWh(median),element('span','unit',' kWh'),'/day')
  else reference.textContent = 'How usage works'
  byId('median').classList.toggle('hasMedian',!!median)
  byId('reference').textContent = (median ? 'The tick marks this meter’s median of ' + kWh(median) + ' kWh/day. ' : '')
    + 'The median uses all positive daily rates on this meter. It takes three positive intervals to compare rates.'
  const entries = byId('entries')
  const batch = document.createDocumentFragment()
  for (const item of items) {
    if (!checking || item.flag) batch.append(reading(item,stats))
  }
  entries.replaceChildren(batch)
  byId('empty').hidden = !!items.length
  document.querySelector('table').hidden = !items.length
  for (const [id,label,stack] of [['undo','Undo',historyBack],['redo','Redo',historyForward]]) {
    const button = byId(id)
    button.disabled = !stack.length
    button.title = label + (stack.length ? ' ' + stack.at(-1).label : '')
    button.setAttribute('aria-label',button.title)
  }
}

meter.onchange = () => {
  selected = meter.value
  checking = false
  statusLine.textContent = ''
  draw()
}
for (const id of ['all','check']) {
  byId(id).onclick = () => {
    checking = id === 'check'
    statusLine.textContent = ''
    draw()
  }
}
byId('explain').onclick = () => {
  byId('about').showModal()
  byId('about').scrollTop = 0
}

// The visible log and session history advance only after a successful write.
function write(next, error) {
  try {
    localStorage.setItem(key, JSON.stringify(next))
    return true
  } catch {
    error.textContent = 'Could not save to this browser. Free some storage and try again.'
    return false
  }
}
function state(focusId) {
  return {book, selected, checking, focusId}
}
function restoreState(snapshot, message) {
  book = snapshot.book
  selected = snapshot.selected
  checking = snapshot.checking
  draw()
  statusLine.textContent = message
  const row = Array.from(byId('entries').rows).find(r => r.dataset.reading === snapshot.focusId)
  const focus = row?.querySelector('.editReading') ?? (meter.disabled ? byId('add') : meter)
  if (row) row.classList.add('changed')
  focus.focus({preventScroll:true})
  const destination = row ?? focus
  destination.scrollIntoView({block:'nearest'})
}
function change(next, id, label, message, beforeId, afterId, error, modal, keepCheck = false) {
  if (!write(next,error)) return
  const before = state(beforeId)
  const after = {book:next, selected:id, checking:keepCheck, focusId:afterId}
  historyBack.push({before,after,label})
  historyForward.length = 0
  modal.close()
  restoreState(after,message)
}
function step(from, to, key, verb) {
  const action = from.at(-1)
  if (!action || !write(action[key].book,statusLine)) return
  to.push(from.pop())
  restoreState(action[key],verb + ' ' + action.label + '.')
}
byId('undo').onclick = () => step(historyBack,historyForward,'before','Undid')
byId('redo').onclick = () => step(historyForward,historyBack,'after','Redid')
document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || event.target.closest('input,textarea,select,[contenteditable]')) return
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    byId(event.shiftKey ? 'redo' : 'undo').click()
  }
})

function updatePreview() {
  const panel = byId('preview')
  panel.replaceChildren()
  byId('clockText').textContent = when.value.replace('T', ' ')
  if (!when.value || !when.validity.valid) return
  const current = {at:when.value, kWh:total.valueAsNumber}
  let earlier, later
  for (const r of book.readings) {
    if (r.meterId !== target.value || r.id === editing?.id) continue
    if (r.at === current.at) {
      panel.append(element('div','warning','This meter has a reading at that time. Choose another minute.'))
      return
    }
    if (r.at < current.at && (!earlier || r.at > earlier.at)) earlier = r
    if (r.at > current.at && (!later || r.at < later.at)) later = r
  }
  if (!earlier) panel.append(element('div','baseline','First reading for this meter'))
  for (const neighbor of [earlier,later]) {
    if (!neighbor) continue
    const before = neighbor === earlier
    const line = element('div','pair')
    const end = element('div','',(before ? 'From ' : 'To ') + stamp(neighbor.at))
    end.append(element('small','',neighbor.kWh.toFixed(3) + ' kWh total'))
    line.append(end)
    if (total.validity.valid) {
      const diff = before ? interval(neighbor,current) : interval(current,neighbor)
      const result = element('div',diff.wh < 0 ? 'warning' : 'result')
      result.append(element('strong','',kWh(diff.wh) + ' kWh'), element('small','',(diff.wh < 0 ? 'Drop · ' : 'in ') + duration(diff.minutes)))
      line.append(result)
    }
    panel.append(line)
  }
}

function showEntry(row) {
  editing = row
  byId('title').textContent = row ? 'Edit reading' : 'Add reading'
  byId('remove').hidden = !row
  byId('error').textContent = ''
  choices(target, selected)
  target.add(new Option('New meter…', ''))
  byId('newName').value = byId('newId').value = ''
  const now = new Date()
  when.value = row?.at ?? new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0,16)
  total.value = row?.kWh.toFixed(3) ?? ''
  byId('note').value = row?.note ?? ''
  target.onchange()
  editor.showModal()
  editor.scrollTop = 0
  if (row && matchMedia('(pointer:fine)').matches) {
    total.focus({preventScroll:true})
    total.select()
  }
}
byId('add').onclick = () => showEntry()
byId('cancel').onclick = () => editor.close()
target.onchange = () => {
  target.title = target.selectedOptions[0]?.text ?? ''
  byId('newMeter').hidden = !!target.value
  byId('newId').required = byId('newName').required = !target.value
  updatePreview()
}
byId('remove').onclick = () => {
  const rows = book.readings.filter(r => r.meterId === selected).sort((a,b) => b.at.localeCompare(a.at))
  const index = rows.indexOf(editing)
  const focus = (rows[index+1] ?? rows[index-1])?.id
  const readings = book.readings.filter(r => r.id !== editing.id)
  const name = selected + ' · ' + stamp(editing.at)
  change({ ...book, readings },selected,'deletion of ' + name,'Deleted ' + name + '.',editing.id,focus,byId('error'),editor)
}
byId('entry').oninput = event => {
  byId('error').textContent = ''
  if (event.target === total || event.target === when) updatePreview()
}
byId('entry').onsubmit = event => {
  event.preventDefault()
  const error = byId('error')
  const meterId = target.value || byId('newId').value.trim()
  let meters = book.meters
  if (!target.value) {
    const name = byId('newName').value.trim()
    if (!name || !meterId) {
      error.textContent = 'Enter a meter ID and name.'
      return
    }
    if (meters.some(m => m.id === meterId)) {
      error.textContent = 'That meter ID is in use.'
      return
    }
    meters = [...meters, {id:meterId, name}]
  }
  const at = when.value
  if (book.readings.some(r => r.id !== editing?.id && r.meterId === meterId && r.at === at)) {
    error.textContent = 'This meter has a reading at that time. Choose another minute.'
    return
  }
  if (Number(total.valueAsNumber.toFixed(3)) !== total.valueAsNumber) {
    error.textContent = 'Use up to three decimal places for kWh.'
    return
  }
  let sequence = book.readings.length + 1
  while (book.readings.some(r => r.id === 'r-' + sequence)) sequence++
  const id = editing?.id ?? 'r-' + sequence
  let note = byId('note').value
  if (editing && editing.note.replace(/\r\n?/g,'\n') === note) note = editing.note
  const row = {...editing,id,meterId,at,kWh:total.valueAsNumber,note}
  if (editing && editing.meterId === meterId && editing.at === at && editing.kWh === row.kWh && editing.note === note) {
    editor.close()
    return
  }
  const readings = editing ? book.readings.map(r => r.id === id ? row : r) : [...book.readings, row]
  const name = meterId + ' · ' + stamp(at)
  const label = (editing ? 'edit to ' : 'addition of ') + name
  const keepCheck = checking && selected === meterId && editing && compare(readings.filter(r => r.meterId === meterId)).items.some(i => i.row.id === id && i.flag)
  change({...book,meters,readings},meterId,label,'Saved ' + meterId + ' · ' + row.kWh.toFixed(3) + ' kWh.',editing?.id,id,error,editor,!!keepCheck)
}

const toggle = byId('filesToggle')
function closeFiles() {
  toggle.setAttribute('aria-expanded','false')
}
toggle.onclick = () => toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click',event => {
  if (!toggle.contains(event.target)) closeFiles()
})
byId('files').onfocusout = event => {
  if (event.relatedTarget && !byId('files').contains(event.relatedTarget)) closeFiles()
}
byId('files').onkeydown = event => {
  if (event.key === 'Escape') {
    closeFiles()
    toggle.focus()
  }
}
byId('fileActions').onclick = () => {
  if (toggle.offsetWidth) toggle.focus()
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
    const meters = incoming.meters.length, readings = incoming.readings.length
    byId('incoming').textContent = file.name + ' contains ' + meters + (meters === 1 ? ' meter' : ' meters')
      + ' and ' + readings + (readings === 1 ? ' reading.' : ' readings.')
      + ' This will replace all meters and readings in this browser.'
    byId('openError').textContent = ''
    replace.showModal()
  } catch {
    statusLine.textContent = 'Could not open this meter log. Check the JSON file.'
  }
}
replace.querySelector('form').onsubmit = event => {
  if (event.submitter?.value !== 'replace') return
  event.preventDefault()
  change(incoming,incoming.meters[0]?.id,'log replacement','Opened ' + incoming.readings.length + ' readings across ' + incoming.meters.length + ' meters.',null,null,byId('openError'),replace)
}
draw()
