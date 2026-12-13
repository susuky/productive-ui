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
const entry = byId('entry')
const total = byId('total')
const at = byId('at')
const undo = byId('undo')
const redo = byId('redo')
const review = byId('review')
const preview = byId('preview')
const error = byId('error')
const bookKey = key + '-selection'

let book = JSON.parse(localStorage.getItem(key)) ?? sample
let selected = book.meters[0]?.id
try {
  const last = sessionStorage.getItem(bookKey)
  if (book.meters.some(m => m.id === last)) selected = last
} catch {}
let previous, nextAction, editing, incoming
let rows, flags, marker
const edits = new Map()
const fmt = wh => (wh / 1000).toFixed(3)
const rateText = wh => wh > 0 && wh < 1 ? '<0.001' : fmt(Math.round(wh))
const stamp = r => r.at.replace('T', ' ')
const meterName = m => m.id + ' · ' + m.name
const timestamp = r => Date.parse(r.at + 'Z')
const wattHours = r => Math.round(r.kWh * 1000)
const chronology = (a, b) => a.at.localeCompare(b.at)

function duration(minutes) {
  const d = Math.floor(minutes / 1440)
  const h = Math.floor(minutes % 1440 / 60)
  const m = minutes % 60
  return [d && d + 'd', h && h + 'h', m && m + 'm'].filter(Boolean).join(' ')
}

function interval(start, end) {
  const wh = wattHours(end) - wattHours(start)
  const minutes = (timestamp(end) - timestamp(start)) / 60000
  return { start, end, wh, minutes, daily: wh * 1440 / minutes }
}

function intervals(list) {
  const records = list.map((r, i) => i ? interval(list[i - 1], r) : { end: r })
  const rates = records.map(x => x.daily).filter(v => v > 0).sort((a,b) => a - b)
  const n = rates.length
  const median = n ? (rates[(n-1) >> 1] + rates[n >> 1]) / 2 : 0
  for (const item of records) {
    if (item.wh < 0) item.flag = 'Drop'
    else if (n >= 3 && item.daily > 2 * median) item.flag = 'High'
    else if (n >= 3 && item.daily > 0 && item.daily < median / 2) item.flag = 'Low'
  }
  return { records: records.reverse(), median, peak: rates.at(-1) || 0 }
}

function node(tag, className, value) {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (value !== undefined) el.textContent = value
  return el
}
function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#' + id)
  svg.setAttribute('aria-hidden', 'true')
  svg.append(use)
  return svg
}
function choices(select, id) {
  select.replaceChildren(...book.meters.map(m => new Option(meterName(m), m.id)))
  select.value = id ?? ''
}

function flagText(item, median) {
  if (item.flag === 'Drop') return 'Drop'
  const ratio = item.daily / median
  return item.flag + ' · ' + (ratio < 0.01 ? '<0.01' : ratio.toFixed(ratio < 1 ? 2 : 1)) + '×'
}

function drawRecord(item, median, peak) {
  const { start, end, wh, minutes, daily, flag } = item
  const tr = node('tr', flag?.toLowerCase())
  tr.setAttribute('role', 'row')
  const cell = (kind, value) => {
    const td = node('td', kind, value)
    td.setAttribute('role', 'cell')
    tr.append(td)
    return td
  }
  const date = node('time', '', end.at.slice(0,10))
  date.dateTime = end.at
  date.append(node('span', 'detail', end.at.slice(11)))
  cell('readAt').append(date)
  cell('amount', end.kWh.toFixed(3))
  const usage = cell('usage')
  const pace = cell('pace')
  if (!start) {
    usage.append(node('span', 'first', 'First reading'))
  } else {
    const detail = 'Since ' + stamp(start) + ' · ' + start.kWh.toFixed(3) + ' kWh'
    usage.title = detail
    usage.append(node('strong', '', fmt(wh)), node('span', 'detail', 'in ' + duration(minutes)), node('span','sr',detail))
    if (wh >= 0) {
      const plot = node('span', 'plot')
      plot.setAttribute('aria-hidden', 'true')
      const fill = node('span', 'fill')
      fill.style.width = (peak ? daily / peak * 100 : 0) + '%'
      plot.append(fill)
      if (!wh) plot.classList.add('zero')
      pace.append(plot)
      const dailyLabel = node('span', 'rate', rateText(daily))
      dailyLabel.append(node('span', 'unit', ' kWh/day'))
      pace.append(dailyLabel)
    }
    if (flag) {
      const reason = node('span', 'flag', flagText(item, median))
      reason.prepend(icon('alertIcon'))
      if (flag === 'Drop') {
        reason.append(node('span', '', ' · Check total'))
        reason.title = 'Lower than the previous total of ' + start.kWh.toFixed(3) + ' kWh'
      } else {
        reason.title = flag + ' relative to the median of ' + rateText(median) + ' kWh/day'
      }
      pace.append(reason)
    } else if (!wh) {
      pace.append(node('span', 'flat', 'No change'))
    }
  }
  cell('notes', end.note)
  const button = node('button', '', 'Edit')
  button.prepend(icon('edit'))
  button.setAttribute('aria-label', 'Edit ' + stamp(end) + ' · ' + end.meterId + ' · ' + end.kWh.toFixed(3) + ' kWh')
  button.onclick = () => showEntry(end)
  edits.set(end.id, button)
  cell('edit').append(button)
  return tr
}

function draw() {
  const current = book.meters.find(m => m.id === selected)
  choices(meter, selected)
  meter.disabled = !current
  byId('identity').textContent = current?.id ?? ''
  byId('name').textContent = current?.name ?? 'No meters'
  byId('identity').parentElement.classList.toggle('longName', !!current && current.name.length + current.id.length > 13)
  undo.disabled = !previous
  undo.hidden = !!nextAction
  redo.hidden = !nextAction
  undo.title = previous ? 'Undo ' + previous.action : 'Undo last change'
  redo.title = nextAction ? 'Redo ' + nextAction.action : ''
  undo.setAttribute('aria-label', undo.title)
  redo.setAttribute('aria-label', redo.title)
  rows = book.readings.filter(r => r.meterId === selected).sort(chronology)
  const { records, median, peak } = intervals(rows)
  flags = records.filter(item => item.flag)
  marker = undefined
  edits.clear()
  const entries = byId('entries')
  entries.style.setProperty('--median', (peak ? 100 * median / peak : 0) + '%')
  entries.classList.toggle('hasMedian', !!peak)
  entries.closest('table').classList.toggle('longTotals', records.some(x => x.end.kWh >= 100000 || Math.abs(x.wh) >= 1000000))
  entries.replaceChildren(...records.map(item => drawRecord(item, median, peak)))
  entries.closest('table').hidden = !rows.length
  byId('summary').hidden = !rows.length
  byId('empty').hidden = !!rows.length
  byId('empty').textContent = current
    ? 'No readings yet. Add a reading to start tracking this meter.'
    : 'Add a reading to create your first meter, or open a JSON log.'
  const comparison = byId('comparison')
  if (median) {
    comparison.replaceChildren(node('span','tick'), 'Median ', node('b','',rateText(median)), ' kWh/day')
  } else {
    comparison.textContent = 'How usage is calculated'
  }
  review.hidden = !flags.length
  byId('reviewCount').textContent = flags.length + ' to review'
  byId('count').textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings')
  byId('count').hidden = !!flags.length
}

function focusRecord(id, highlight = true) {
  const destination = edits.get(id)
  if (marker) marker.classList.remove('marked')
  if (!destination) {
    (meter.disabled ? byId('add') : meter).focus()
    return
  }
  marker = destination.closest('tr')
  if (highlight) marker.classList.add('marked')
  destination.focus({ preventScroll: true })
  const box = marker.getBoundingClientRect()
  if (box.top < document.querySelector('header').offsetHeight || box.bottom > innerHeight) {
    destination.scrollIntoView({ block: 'center' })
  }
}
review.onclick = () => {
  const current = flags.findIndex(item => edits.get(item.end.id).closest('tr') === marker)
  const next = flags[(current + 1) % flags.length]
  focusRecord(next.end.id)
}
byId('explain').onclick = () => byId('method').showModal()

function selectMeter(id) {
  selected = id
  try {
    if (id === undefined) sessionStorage.removeItem(bookKey)
    else sessionStorage.setItem(bookKey, id)
  } catch {}
  draw()
}
meter.onchange = () => {
  selectMeter(meter.value)
  statusLine.textContent = ''
}
function write(next, output) {
  try {
    localStorage.setItem(key, JSON.stringify(next))
    return true
  } catch {
    output.textContent = 'Could not save locally. Free up browser storage and try again.'
    return false
  }
}
function apply(next, id, message, focus) {
  book = next
  if (editor.open) editor.close()
  if (replace.open) replace.close()
  statusLine.textContent = message
  selectMeter(id)
  focusRecord(focus)
}
function change(next, id, action, message, focus, restoreFocus) {
  if (!write(next, editor.open ? error : replace.open ? byId('replaceError') : statusLine)) return
  previous = { book, selected, action, focus: restoreFocus, replay: focus, destination: id }
  nextAction = undefined
  apply(next, id, message, focus)
}
undo.onclick = () => {
  const snap = previous
  if (!snap || !write(snap.book, statusLine)) return
  nextAction = { book, selected: snap.destination, action: snap.action, focus: snap.replay, restore: snap }
  previous = undefined
  apply(snap.book, snap.selected, 'Undid ' + snap.action + '.', snap.focus)
}
redo.onclick = () => {
  const snap = nextAction
  if (!snap || !write(snap.book, statusLine)) return
  previous = snap.restore
  nextAction = undefined
  apply(snap.book, snap.selected, 'Redid ' + snap.action + '.', snap.focus)
}
document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || event.target.matches('input,textarea,select') || event.isComposing) return
  if (!(event.metaKey || event.ctrlKey) || event.altKey) return
  const command = event.key.toLowerCase()
  if (command !== 'z' && command !== 'y') return
  event.preventDefault()
  const button = command === 'y' || event.shiftKey ? redo : undo
  if (!button.hidden && !button.disabled) button.click()
})

function drawPreview() {
  preview.replaceChildren()
  if (!at.value || !at.validity.valid || at.value.length !== 16) return
  const around = book.readings.filter(r => r.meterId === target.value && r.id !== editing?.id).sort(chronology)
  if (around.some(r => r.at === at.value)) {
    preview.append(node('span', 'warning', 'This meter has a reading at that time.'))
    return
  }
  if (!around.length) {
    preview.textContent = 'First reading for this meter'
    return
  }
  if (!total.validity.valid || !Number.isFinite(total.valueAsNumber)) return
  const draft = { at:at.value, kWh:total.valueAsNumber }
  const index = around.findIndex(r => r.at > draft.at)
  const before = index === -1 ? around.at(-1) : around[index-1]
  const after = around[index]
  function line(word, other, segment) {
    const row = node('div', 'neighbor')
    const when = node('span', '', word + ' ' + stamp(other))
    when.append(node('span', 'detail', other.kWh.toFixed(3) + ' kWh'))
    const delta = node('strong', segment.wh < 0 ? 'warning' : '', fmt(segment.wh) + ' kWh')
    delta.append(node('span', 'detail', (segment.wh < 0 ? 'Drop · ' : '') + duration(segment.minutes)))
    row.append(when, delta)
    preview.append(row)
  }
  if (before) line('From', before, interval(before, draft))
  if (after) line('To', after, interval(draft, after))
}
function showEntry(row) {
  editing = row
  byId('title').textContent = row ? 'Edit reading' : 'Add reading'
  byId('remove').hidden = !row
  error.textContent = ''
  choices(target, selected)
  target.add(new Option('New meter…', ''))
  if (!selected) target.value = ''
  byId('newName').value = byId('newId').value = ''
  const now = new Date()
  at.value = row?.at ?? new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  total.value = row?.kWh ?? ''
  byId('note').value = row?.note ?? ''
  target.onchange()
  editor.showModal()
  editor.querySelector('.fields').scrollTop = 0
  if (row) {
    total.focus()
    total.scrollIntoView({ block:'nearest' })
    total.select()
  }
}
byId('add').onclick = () => showEntry()
byId('cancel').onclick = () => editor.close()
target.onchange = () => {
  byId('newMeter').hidden = !!target.value
  byId('newId').required = byId('newName').required = !target.value
  drawPreview()
}
byId('remove').onclick = () => {
  const readings = book.readings.filter(r => r.id !== editing.id)
  const index = rows.indexOf(editing)
  const focus = rows[index+1]?.id ?? rows[index-1]?.id
  const label = editing.meterId + ' · ' + stamp(editing)
  change({ ...book, readings }, selected, 'deletion of ' + label, 'Deleted ' + label + '.', focus, editing.id)
}
entry.oninput = event => {
  error.textContent = ''
  if (event.target === total || event.target === at) drawPreview()
}
entry.onsubmit = event => {
  event.preventDefault()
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
    meters = [...meters, { id: meterId, name }]
  }
  if (at.value.length !== 16) {
    error.textContent = 'Enter a four-digit year and a time to the minute.'
    return
  }
  if (book.readings.some(r => r.id !== editing?.id && r.meterId === meterId && r.at === at.value)) {
    error.textContent = 'This meter has a reading at that time.'
    return
  }
  const kWh = total.valueAsNumber
  if (!Number.isFinite(kWh) || kWh < 0 || Number(kWh.toFixed(3)) !== kWh) {
    error.textContent = 'Enter a nonnegative total with up to three decimal places.'
    return
  }
  let sequence = book.readings.length + 1
  while (book.readings.some(r => r.id === 'r-' + sequence)) sequence++
  const id = editing?.id ?? 'r-' + sequence
  const note = byId('note').value
  const sameNote = editing && editing.note.replace(/\r\n?/g,'\n') === note
  const row = { ...editing, id, meterId, at:at.value, kWh, note:sameNote ? editing.note : note }
  if (editing && editing.at === row.at && editing.meterId === meterId && editing.kWh === kWh && sameNote) {
    editor.close()
    return
  }
  const readings = editing ? book.readings.map(r => r.id === id ? row : r) : [...book.readings, row]
  const label = meterId + ' · ' + stamp(row) + ' · ' + kWh.toFixed(3) + ' kWh'
  const action = (editing ? 'edit to ' : 'addition of ') + label
  change({ ...book, meters, readings }, meterId, action, 'Saved locally · ' + label, id, editing?.id)
}

const files = byId('files')
function showFiles(open) {
  files.setAttribute('aria-expanded', String(open))
}
files.onclick = () => showFiles(files.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', event => {
  if (!files.contains(event.target)) showFiles(false)
})
document.addEventListener('focusin', event => {
  if (!byId('utilities').contains(event.target)) showFiles(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && files.getAttribute('aria-expanded') === 'true') {
    showFiles(false)
    files.focus()
  }
})
byId('fileActions').addEventListener('click', () => {
  if (files.offsetWidth) files.focus()
})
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
    byId('replaceError').textContent = ''
    replace.showModal()
  } catch {
    statusLine.textContent = 'Could not open this meter log. Check the JSON file.'
  }
}
byId('reject').onclick = () => replace.close()
replace.querySelector('form').onsubmit = event => {
  event.preventDefault()
  change(incoming, incoming.meters[0]?.id, 'log replacement', 'Log opened and saved locally.')
}
draw()
