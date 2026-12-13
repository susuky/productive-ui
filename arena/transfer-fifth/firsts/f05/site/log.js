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
const entries = byId('entries')
const review = byId('review')
const total = byId('total')
const at = byId('at')
let book = JSON.parse(localStorage.getItem(key)) ?? sample
let selected = book.meters[0]?.id
let previous, redo, editing, incoming
let activeId

function choices(select, id) {
  select.replaceChildren(...book.meters.map(m => new Option(m.id + ' · ' + m.name, m.id)))
  select.value = id ?? ''
}

function node(tag, className, text) {
  const el = document.createElement(tag)
  el.className = className
  if (text !== undefined) el.textContent = text
  return el
}

function stamp(row) { return row.at.replace('T', ' ') }
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
})
function civilDate(row) { return dateFormatter.format(new Date(row.at + 'Z')) }

function duration(minutes) {
  const d = Math.floor(minutes / 1440)
  const h = Math.floor(minutes % 1440 / 60)
  const m = minutes % 60
  if (d && !h && !m) return d + (d === 1 ? ' day' : ' days')
  if (h && !d && !m) return h + (h === 1 ? ' hour' : ' hours')
  if (!d && !h) return m + ' min'
  return [d && d + 'd', h && h + 'h', m && m + 'm'].filter(Boolean).join(' ')
}

// Treat both local clock readings alike, regardless of the browser's time zone.
// Subtract whole Wh so small differences survive large cumulative totals.
function interval(start, end) {
  const minutes = (Date.parse(end.at + 'Z') - Date.parse(start.at + 'Z')) / 60000
  const used = (Math.round(end.kWh * 1000) - Math.round(start.kWh * 1000)) / 1000
  return {start, used, span: duration(minutes), daily: used * 1440 / minutes}
}
function rateText(value) {
  return value > 0 && value < 0.0005 ? '<0.001' : value.toFixed(3)
}
function readings(id) {
  return book.readings.filter(r => r.meterId === id).sort((a,b) => a.at.localeCompare(b.at))
}
function analyze(rows) {
  const items = rows.map((row,i) => ({row, period: i ? interval(rows[i-1], row) : null}))
  const rates = items.map(i => i.period?.daily).filter(n => n > 0).sort((a,b) => a-b)
  const middle = Math.floor(rates.length/2)
  const median = rates.length ? (rates[middle] + rates[rates.length-1-middle]) / 2 : 0
  for (const item of items) {
    if (!item.period) continue
    const {daily} = item.period
    if (daily < 0) item.flag = 'Drop'
    else if (daily === 0) item.flag = 'Flat'
    else if (rates.length >= 3 && daily >= 2 * median) item.flag = 'High'
    else if (rates.length >= 3 && daily <= median / 2) item.flag = 'Low'
    item.check = !!item.flag && item.flag !== 'Flat'
  }
  return {items: items.reverse(), median, max: rates.at(-1)}
}

function makeRow({row, period, flag, check}, max) {
  const tr = entries.insertRow()
  tr.setAttribute('role','row')
  tr.dataset.id = row.id
  if (flag) tr.className = flag.toLowerCase()
  if (check) tr.dataset.review = 'true'
  function cell(name) {
    const td = tr.insertCell()
    td.className = name
    td.setAttribute('role','cell')
    return td
  }
  const time = node('time', 'stamp')
  time.dateTime = row.at
  time.append(node('span','',civilDate(row)), node('span','clock',row.at.slice(11)))
  cell('date').append(time)
  cell('amount').textContent = row.kWh.toFixed(3)
  const used = cell('used')
  const rate = cell('rate')
  if (period) {
    const range = stamp(period.start) + ' to ' + stamp(row)
    const quantity = node('strong','quantity', period.used.toFixed(3))
    const label = period.used < 0 ? ' kWh change, meter total fell' : ' kWh used'
    used.setAttribute('aria-label', period.used.toFixed(3) + label + ' in ' + period.span + ', ' + range)
    used.title = range
    used.append(quantity, node('span','span',period.span))
    if (period.used < 0) {
      rate.append(node('strong','flag','Drop'),node('span','span','Check totals'))
    } else {
      rate.append(node('span','perDay',rateText(period.daily)))
      const track = node('div','track')
      track.setAttribute('aria-hidden','true')
      const bar = node('i','bar')
      bar.style.width = (max ? period.daily/max*100 : 0) + '%'
      track.append(bar)
      rate.append(track)
      if (flag) rate.append(node('strong','flag',flag))
    }
  } else {
    used.append(node('span','first','First reading'))
    rate.textContent = '—'
  }
  cell('notes').textContent = row.note
  const edit = node('button','editButton')
  edit.setAttribute('aria-label', 'Edit ' + stamp(row))
  edit.append(byId('editIcon').content.cloneNode(true),node('span','wide','Edit'))
  edit.onclick = () => showEntry(row)
  cell('edit').append(edit)
  tr.onclick = event => {
    if (!event.target.closest('button') && !window.getSelection().toString()) {
      edit.focus({preventScroll:true})
      showEntry(row)
    }
  }
}
function focusRow(id, fallback) {
  const tr = [...entries.rows].find(r => r.dataset.id === id)
  entries.querySelector('.current')?.classList.remove('current')
  tr?.classList.add('current')
  activeId = tr?.dataset.id
  const action = tr?.querySelector('button') ?? fallback
  if (!action) return
  action.focus({preventScroll:true})
  ;(tr ?? action).scrollIntoView({block:'nearest'})
}

function draw() {
  choices(meter, selected)
  meter.disabled = !book.meters.length
  if (!book.meters.length) meter.add(new Option('No meters',''))
  byId('undo').disabled = !previous
  byId('undo').hidden = !!redo
  byId('redo').hidden = !redo
  const {items, median, max} = analyze(readings(selected))
  entries.replaceChildren()
  byId('empty').hidden = items.length > 0
  byId('summary').hidden = !items.length
  byId('method').hidden = true
  byId('methodToggle').setAttribute('aria-expanded','false')
  byId('benchmark').textContent = median ? 'Median ' + rateText(median) + ' kWh/day' :
    items.length > 1 ? 'How usage works' : 'First reading'
  byId('count').textContent = items.length + (items.length === 1 ? ' reading' : ' readings')
  const flagged = items.filter(x => x.check)
  review.hidden = !flagged.length
  byId('reviewCount').textContent = flagged.length + ' to check'
  review.title = 'Go to next unusual interval'
  entries.style.setProperty('--median',max ? (median/max*100) + '%' : '0%')
  entries.classList.toggle('hasMedian', !!max)
  for (const item of items) makeRow(item, max)
}

review.onclick = () => {
  const flagged = [...entries.querySelectorAll('[data-review]')]
  const index = flagged.findIndex(tr => tr.dataset.id === activeId)
  focusRow(flagged[(index + 1) % flagged.length].dataset.id)
}
byId('methodToggle').onclick = event => {
  const help = byId('method')
  help.hidden = !help.hidden
  event.currentTarget.setAttribute('aria-expanded',String(!help.hidden))
}

const filesToggle = byId('filesToggle')
function filesOpen(value) {
  filesToggle.setAttribute('aria-expanded', String(value))
}
filesToggle.onclick = () => filesOpen(filesToggle.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', event => {
  if (!filesToggle.contains(event.target)) filesOpen(false)
})
document.addEventListener('focusin',event => {
  if (!event.target.closest('.fileGroup')) filesOpen(false)
})
byId('files').addEventListener('click',() => {
  if (filesToggle.getAttribute('aria-expanded') === 'true') filesToggle.focus()
})
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && filesToggle.getAttribute('aria-expanded') === 'true') {
    filesOpen(false)
    filesToggle.focus()
  }
  if (editor.open || replace.open || ['INPUT','TEXTAREA','SELECT'].includes(event.target.tagName)) return
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
    const button = event.shiftKey ? byId('redo') : byId('undo')
    if (!button.hidden && !button.disabled) {
      event.preventDefault()
      button.click()
    }
  }
})

function persist(next, id, message, nextActive, direction = 'save') {
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    const line = editor.open ? byId('error') : statusLine
    line.textContent = 'Could not save to this browser. Free up local storage and try again.'
    line.scrollIntoView({block:'nearest'})
    return
  }
  const snapshot = {book, selected, activeId}
  previous = direction === 'undo' ? undefined : snapshot
  redo = direction === 'undo' ? snapshot : undefined
  if (editor.open) editor.close()
  book = next
  selected = id
  draw()
  statusLine.textContent = message
  focusRow(nextActive, meter.disabled ? byId('add') : meter)
}
byId('undo').onclick = () => {
  persist(previous.book, previous.selected, 'Last change undone.', previous.activeId, 'undo')
}
byId('redo').onclick = () => {
  persist(redo.book, redo.selected, 'Change restored.', redo.activeId, 'redo')
}
meter.onchange = () => {
  selected = meter.value
  activeId = undefined
  statusLine.textContent = ''
  draw()
}

function showEntry(row) {
  editing = row
  activeId = row?.id
  byId('title').textContent = row ? 'Edit reading' : 'Add reading'
  byId('remove').hidden = !row
  byId('error').textContent = ''
  choices(target, selected)
  target.add(new Option('New meter…', ''))
  byId('newName').value = byId('newId').value = ''
  const now = new Date()
  at.value = row?.at ?? new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,16)
  total.value = row ? row.kWh.toFixed(3) : ''
  byId('note').value = row?.note ?? ''
  target.onchange()
  editor.showModal()
  editor.scrollTop = 0
  if (row && !matchMedia('(pointer: coarse)').matches) {
    total.focus()
    total.select()
  }
}

function preview() {
  const panel = byId('preview')
  panel.replaceChildren()
  if (!at.value || !at.validity.valid) return
  if (!target.value) {
    panel.textContent = 'First reading for this meter.'
    return
  }
  const others = readings(target.value).filter(r => r.id !== editing?.id)
  let pos = others.findIndex(r => r.at >= at.value)
  if (pos === -1) pos = others.length
  if (others[pos]?.at === at.value) {
    panel.textContent = 'This meter has a reading at that time.'
    return
  }
  const draft = {at:at.value, kWh:total.valueAsNumber}
  if (!pos) panel.append(node('span','origin','First reading for this meter.'))
  for (const [other, before] of [[others[pos-1],true],[others[pos],false]]) {
    if (!other) continue
    const line = node('div','interval')
    const ref = node('span','reference',(before ? 'From ' : 'To ') + stamp(other))
    ref.append(node('span','reading',other.kWh.toFixed(3) + ' kWh'))
    line.append(ref)
    if (total.validity.valid) {
      const delta = before ? interval(other,draft) : interval(draft,other)
      const value = delta.used.toFixed(3) + ' kWh'
      const result = node('strong','result',delta.used < 0 ? 'Drop ' + value : value)
      if (delta.used < 0) line.classList.add('drop')
      result.append(node('span','span',delta.span + (delta.used < 0 ? ' · Check totals' : ' · ' + rateText(delta.daily) + ' kWh/day')))
      line.append(result)
    }
    panel.append(line)
  }
}

byId('add').onclick = () => showEntry()
byId('cancel').onclick = () => editor.close()
target.onchange = () => {
  byId('newMeter').hidden = !!target.value
  byId('newId').required = byId('newName').required = !target.value
  preview()
}
byId('remove').onclick = () => {
  const rows = readings(selected)
  const index = rows.findIndex(r => r.id === editing.id)
  const neighbor = rows[index+1] ?? rows[index-1]
  const readingsLeft = book.readings.filter(r => r.id !== editing.id)
  persist({ ...book, readings:readingsLeft }, selected, 'Reading deleted.', neighbor?.id)
}
byId('entry').oninput = event => {
  byId('error').textContent = ''
  if (event.target === at || event.target === total) preview()
}
function invalid(field,message) {
  byId('error').textContent = message
  field.focus()
}
byId('entry').onsubmit = event => {
  event.preventDefault()
  const meterId = target.value || byId('newId').value.trim()
  let meters = book.meters
  if (!target.value) {
    const name = byId('newName').value.trim()
    if (!name || !meterId) {
      invalid(byId(!meterId ? 'newId':'newName'), 'Enter a meter ID and name.')
      return
    }
    if (meters.some(m => m.id === meterId)) {
      invalid(byId('newId'), 'That meter ID is in use.')
      return
    }
    meters = [...meters, { id: meterId, name }]
  }
  if (at.value.length !== 16) {
    invalid(at, 'Use a four-digit year and a time to the minute.')
    return
  }
  if (book.readings.some(r => r.id !== editing?.id && r.meterId === meterId && r.at === at.value)) {
    invalid(at, 'This meter has a reading at that time.')
    return
  }
  let sequence = book.readings.length + 1
  while (book.readings.some(r => r.id === 'r-' + sequence)) sequence++
  const id = editing?.id ?? 'r-' + sequence
  const row = { ...editing, id, meterId, at:at.value, kWh:total.valueAsNumber, note:byId('note').value }
  if (editing && ['meterId','at','kWh','note'].every(k => row[k] === editing[k])) {
    editor.close()
    return
  }
  const changed = editing ? book.readings.map(r => r.id === id ? row : r) : [...book.readings, row]
  persist({ ...book, meters, readings:changed }, meterId, 'Reading saved. ' + row.kWh.toFixed(3) + ' kWh at ' + stamp(row) + '.', id)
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
    replace.showModal()
  } catch {
    statusLine.textContent = 'Could not open this meter log. Check the JSON file.'
  }
}
replace.querySelector('form').onsubmit = event => {
  if (event.submitter?.value !== 'replace') return
  event.preventDefault()
  replace.close()
  persist(incoming, incoming.meters[0]?.id, 'Log opened.')
}
draw()
