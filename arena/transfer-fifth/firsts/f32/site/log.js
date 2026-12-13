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
let book = JSON.parse(localStorage.getItem(key)) ?? sample
let selected = book.meters[0]?.id
let previous, editing, incoming

function choices(select, id) {
  select.replaceChildren(...book.meters.map(m => new Option(m.id + ' · ' + m.name, m.id)))
  select.value = id ?? ''
}

const calendar = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })
const dateLabel = at => calendar.format(new Date(at + 'Z'))
const stamp = at => dateLabel(at) + ' · ' + at.slice(11)
const flagNames = { high: 'High', low: 'Low', drop: 'Drop', flat: 'Flat' }
let flaggedOnly = false
let noticeTimer

function part(type, cls, text) {
  const el = document.createElement(type)
  el.className = cls
  if (text !== undefined) el.textContent = text
  return el
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#i-' + name)
  svg.setAttribute('aria-hidden', 'true')
  svg.append(use)
  return svg
}

function spanLabel(minutes) {
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor(minutes / 60) % 24
  const mins = minutes % 60
  if (!hours && !mins) return days + (days === 1 ? ' day' : ' days')
  return [days && days + 'd', hours && hours + 'h', mins && mins + 'm'].filter(Boolean).join(' ')
}

function chronological(meterId, omitId) {
  return book.readings.filter(r => r.meterId === meterId && r.id !== omitId)
    .sort((a, b) => a.at.localeCompare(b.at))
}

// Compare wall-clock minutes without applying the viewer's time zone or daylight saving.
function interval(start, end) {
  const minutes = (Date.parse(end.at + 'Z') - Date.parse(start.at + 'Z')) / 60000
  const wattHours = Math.round(end.kWh * 1000) - Math.round(start.kWh * 1000)
  return { start, minutes, used: wattHours / 1000, rate: wattHours * 1440 / minutes / 1000 }
}

function analyze(meterId) {
  const readings = chronological(meterId)
  const rows = readings.map((reading, i) => i === 0 ? { reading } :
    { reading, ...interval(readings[i - 1], reading) })
  const rates = rows.map(r => r.rate).filter(r => r > 0).sort((a, b) => a - b)
  const mid = Math.floor(rates.length / 2)
  const typical = rates.length < 3 ? null :
    rates.length % 2 ? rates[mid] : (rates[mid - 1] + rates[mid]) / 2
  let flagged = 0
  for (const row of rows) {
    if (row.used < 0) row.flag = 'drop'
    else if (row.used === 0) row.flag = 'flat'
    else if (typical && row.rate > typical * 2) row.flag = 'high'
    else if (typical && row.rate < typical / 2) row.flag = 'low'
    if (row.flag) flagged++
  }
  return { rows: rows.reverse(), typical, flagged, peak: rates.at(-1) || 1 }
}

const rateFormat = new Intl.NumberFormat('en-US', {
  useGrouping: false, minimumFractionDigits: 3, maximumFractionDigits: 3
})
function rateLabel(rate) {
  return rate > 0 && rate < .001 ? '<0.001' : rateFormat.format(rate)
}

function makeRow(item, stats) {
  const { reading: r, start, used, minutes, rate, flag } = item
  const tr = part('tr', flag || '')
  const when = tr.insertCell()
  when.className = 'when'
  const time = part('time', '', dateLabel(r.at))
  time.dateTime = r.at
  time.append(part('span', 'sub', r.at.slice(11)))
  when.append(time)

  const total = tr.insertCell()
  total.className = 'amount'
  total.textContent = r.kWh.toFixed(3)
  const value = tr.insertCell()
  value.className = 'usage'
  const daily = tr.insertCell()
  daily.className = 'daily'
  if (!start) {
    value.append(part('span', 'first', 'First reading'))
    daily.append(part('span', 'quiet', '—'))
  } else {
    value.title = 'From ' + stamp(start.at) + ' to ' + stamp(r.at)
    value.append(part('strong', '', used.toFixed(3)), part('span', 'sub', spanLabel(minutes)))
    const chart = part('div', 'chart')
    if (used >= 0) {
      const amount = part('span', 'rate', rateLabel(rate))
      amount.append(part('span', 'unit', ' kWh/day'))
      const track = part('span', 'track')
      track.setAttribute('aria-hidden', 'true')
      const fill = part('span', 'fill')
      fill.style.width = (rate / stats.peak * 100) + '%'
      if (rate > 0) fill.style.minWidth = '2px'
      track.append(fill)
      if (stats.typical) {
        const marker = part('span', 'marker')
        marker.style.left = (stats.typical / stats.peak * 100) + '%'
        track.append(marker)
      }
      chart.append(amount, track)
    } else {
      chart.append(part('span', 'rate quiet', '—'), part('span', 'noRate', 'Total fell'))
    }
    if (flag) {
      const badge = part('span', 'badge')
      badge.append(icon(flag), flagNames[flag])
      chart.append(badge)
    }
    daily.append(chart)
    if (flaggedOnly) {
      const earlier = part('button', 'from')
      earlier.append(part('span', '', 'From ' + stamp(start.at) + ' · ' + start.kWh.toFixed(3) + ' kWh'), icon('edit'))
      earlier.title = 'Edit previous reading'
      earlier.setAttribute('aria-label', 'Edit previous reading ' + start.at.replace('T', ' '))
      earlier.onclick = event => {
        event.stopPropagation()
        showEntry(start)
      }
      daily.append(earlier)
    }
  }

  const note = tr.insertCell()
  note.className = 'notes'
  if (r.note) note.append(icon('note'), part('span', '', r.note))

  const button = part('button', 'editButton')
  button.type = 'button'
  button.append(icon('edit'))
  button.title = 'Edit reading'
  button.setAttribute('aria-label', 'Edit ' + r.at.replace('T', ' '))
  const action = tr.insertCell()
  action.className = 'edit'
  action.append(button)
  tr.onclick = event => {
    if (!button.contains(event.target) && !window.getSelection().isCollapsed) return
    showEntry(r)
  }
  return tr
}

function draw(focusId) {
  choices(meter, selected)
  const current = book.meters.find(m => m.id === selected)
  meter.disabled = !current
  byId('meterName').textContent = current ? current.name : 'No meters'
  byId('meterCode').textContent = current?.id ?? ''
  byId('undo').disabled = !previous
  byId('all').setAttribute('aria-pressed', !flaggedOnly)
  byId('flags').setAttribute('aria-pressed', flaggedOnly)
  const stats = analyze(selected)
  byId('all').querySelector('.count').textContent = stats.rows.length
  byId('flags').querySelector('.count').textContent = stats.flagged
  byId('typical').textContent = stats.typical ? 'Typical ' + rateLabel(stats.typical) + ' kWh/day' : 'Usage and flags'
  byId('typical').classList.toggle('withMarker', !!stats.typical)
  byId('reference').textContent = (stats.typical ? 'Typical daily use is ' + rateLabel(stats.typical) +
    ' kWh/day. The vertical marks show this value. ' : '') +
    'High and low flags use this meter’s median daily rate once there are at least three positive intervals.'
  const rows = flaggedOnly ? stats.rows.filter(row => row.flag) : stats.rows
  byId('empty').hidden = !!rows.length
  byId('historyTable').hidden = !rows.length
  byId('emptyText').textContent = flaggedOnly ? 'No flagged changes for this meter.' :
    current ? 'No readings yet.' : 'Add a reading to create your first meter.'
  byId('showAll').hidden = !flaggedOnly

  const entries = document.createDocumentFragment()
  let focusRow
  for (const item of rows) {
    const row = makeRow(item, stats)
    if (item.reading.id === focusId) focusRow = row
    entries.append(row)
  }
  byId('entries').replaceChildren(entries)
  if (focusRow) {
    focusRow.classList.add('changed')
    focusRow.scrollIntoView({ block: 'nearest' })
    focusRow.querySelector('.editButton').focus({ preventScroll: true })
  }
}

function notify(message, undo = false) {
  clearTimeout(noticeTimer)
  statusLine.textContent = message
  byId('revert').hidden = !undo
  byId('notice').hidden = !message
  if (message) noticeTimer = setTimeout(() => notify(''), 4500)
}

function persist(next, id, message, focusId) {
  localStorage.setItem(key, JSON.stringify(next))
  book = next
  selected = id
  draw(focusId)
  notify(message, !!previous)
}
function change(next, id, message, focusId) {
  previous = { book, selected, flaggedOnly, focusId: editing?.id }
  flaggedOnly = false
  persist(next, id, message, focusId)
}
byId('revert').onclick = byId('undo').onclick = () => {
  const snapshot = previous
  previous = undefined
  flaggedOnly = snapshot.flaggedOnly
  persist(snapshot.book, snapshot.selected, 'Last change undone.', snapshot.focusId)
}
meter.onchange = () => {
  selected = meter.value
  flaggedOnly = false
  notify('')
  draw()
}
byId('showAll').onclick = byId('all').onclick = () => {
  flaggedOnly = false
  draw()
}
byId('flags').onclick = () => {
  flaggedOnly = true
  draw()
}
byId('help').onclick = () => byId('explanation').showModal()
byId('closeInfo').onclick = () => byId('explanation').close()

const fileButton = byId('fileButton')
function toggleFiles(open) {
  fileButton.setAttribute('aria-expanded', open)
}
fileButton.onclick = () => toggleFiles(fileButton.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', event => {
  if (!fileButton.contains(event.target)) toggleFiles(false)
})
byId('files').onfocusout = event => {
  if (!byId('files').contains(event.relatedTarget)) toggleFiles(false)
}
byId('files').onkeydown = event => {
  if (event.key === 'Escape') {
    toggleFiles(false)
    fileButton.focus()
  }
}

const atField = byId('at')
const totalField = byId('total')
const preview = byId('preview')

function updatePreview() {
  const at = atField.value
  const current = { at, kWh: totalField.valueAsNumber }
  preview.replaceChildren()
  preview.hidden = true
  if (!target.value || !atField.validity.valid || !totalField.validity.valid) return
  const others = chronological(target.value, editing?.id)
  if (others.some(r => r.at === at)) return
  const index = others.findIndex(r => r.at > at)
  const before = index === -1 ? others.at(-1) : others[index - 1]
  const after = others[index]
  function previewLine(label, start, end) {
    const { used } = interval(start, end)
    const line = part('div', used < 0 ? 'drop' : '')
    line.append(part('span', '', label), part('strong', '', used.toFixed(3) + ' kWh' + (used < 0 ? ' · Drop' : '')))
    preview.append(line)
  }
  if (before) previewLine('Since ' + stamp(before.at), before, current)
  else preview.append(part('div', '', 'First reading'))
  if (after) previewLine('Until ' + stamp(after.at), current, after)
  preview.hidden = false
}

function showEntry(row) {
  notify('')
  editing = row
  byId('title').textContent = row ? 'Edit reading' : 'Add reading'
  byId('remove').hidden = !row
  byId('error').textContent = ''
  choices(target, selected)
  target.add(new Option('New meter…', ''))
  byId('newName').value = byId('newId').value = ''
  const now = new Date()
  atField.value = row?.at ?? new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  totalField.value = row?.kWh ?? ''
  byId('note').value = row?.note ?? ''
  target.onchange()
  editor.showModal()
}
byId('add').onclick = () => showEntry()
byId('cancel').onclick = () => editor.close()
target.onchange = () => {
  byId('newMeter').hidden = !!target.value
  byId('newId').required = byId('newName').required = !target.value
  updatePreview()
}
byId('remove').onclick = () => {
  const readings = book.readings.filter(r => r.id !== editing.id)
  editor.close()
  change({ ...book, readings }, selected, 'Reading deleted.')
}
byId('entry').oninput = event => {
  byId('error').textContent = ''
  if (event.target === atField || event.target === totalField) updatePreview()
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
    meters = [...meters, { id: meterId, name }]
  }
  const at = byId('at').value
  if (book.readings.some(r => r.id !== editing?.id && r.meterId === meterId && r.at === at)) {
    error.textContent = 'This meter has a reading at that time.'
    return
  }
  let sequence = book.readings.length + 1
  while (book.readings.some(r => r.id === 'r-' + sequence)) sequence++
  const id = editing?.id ?? 'r-' + sequence
  const row = { ...editing, id, meterId, at, kWh: byId('total').valueAsNumber, note: byId('note').value }
  const readings = editing ? book.readings.map(r => r.id === id ? row : r) : [...book.readings, row]
  editor.close()
  change({ ...book, meters, readings }, meterId, 'Reading saved.', id)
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
    editing = undefined
    replace.returnValue = ''
    replace.showModal()
  } catch {
    notify('Could not open this meter log. Check the JSON file.')
  }
}
replace.onclose = () => {
  if (replace.returnValue === 'replace') change(incoming, incoming.meters[0]?.id, 'Log opened.')
}
notify('')
draw()
