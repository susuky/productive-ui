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

const shortMonth = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const day = at => Number(at.slice(8, 10)) + ' ' + shortMonth[Number(at.slice(5, 7)) - 1]
const date = at => day(at) + ' ' + at.slice(0, 4)
const stamp = r => date(r.at) + ', ' + r.at.slice(11)
const total = n => n.toFixed(3)
const perDay = n => n > 0 && n < .0005 ? '<0.001' : total(Math.round(n * 1000) / 1000)
const compact = new Intl.NumberFormat('en', { notation:'compact', maximumSignificantDigits:2 })
const narrowChart = matchMedia('(max-width: 960px)')
let intervals = [], median, onlyAlerts = false

function element(tag, className = '', caption = '') {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = caption
  return node
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('aria-hidden', 'true')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#' + name)
  svg.append(use)
  return svg
}
function duration(mins) {
  const days = Math.floor(mins / 1440), hours = Math.floor(mins % 1440 / 60), minutes = mins % 60
  return [days && days + 'd', hours && hours + 'h', minutes && minutes + 'm'].filter(Boolean).join(' ')
}
// The property clock has no time zone. Compare its calendar fields, never the browser's local offsets.
function interval(start, end) {
  if (!start) return { end, kind: 'first' }
  const minutes = (Date.parse(end.at + 'Z') - Date.parse(start.at + 'Z')) / 60000
  const used = (Math.round(end.kWh * 1000) - Math.round(start.kWh * 1000)) / 1000
  const rate = used < 0 ? null : used * 1440 / minutes
  return { start, end, minutes, used, rate, kind: used < 0 ? 'drop' : used === 0 ? 'flat' : 'normal' }
}
function ordered(id) {
  return book.readings.filter(r => r.meterId === id).sort((a, b) => a.at.localeCompare(b.at))
}
function calculate() {
  const list = ordered(selected)
  intervals = list.map((r, i) => interval(list[i-1], r))
  const rates = intervals.map(i => i.rate).filter(n => n > 0).sort((a, b) => a-b)
  const middle = Math.floor(rates.length / 2)
  median = rates.length < 3 ? null :
    rates.length % 2 ? rates[middle] : (rates[middle-1] + rates[middle]) / 2
  for (const i of intervals) {
    if (median && i.rate > 0) {
      if (i.rate >= 2 * median) i.kind = 'high'
      if (i.rate <= median / 2) i.kind = 'low'
    }
  }
}
const flagged = i => ['high','low','drop'].includes(i.kind)
function badge(i) {
  const label = { high:'High', low:'Low', drop:'Total fell', flat:'No change' }[i.kind]
  const result = element('span', 'badge ' + i.kind, label)
  if (flagged(i)) result.prepend(icon('warning'))
  return result
}
function describe(i) {
  const value = i.kind === 'drop' ? 'Total fell by ' + total(-i.used) : total(i.used) + ' kWh used'
  return stamp(i.start) + ' to ' + stamp(i.end) + '. ' + value +
    (i.rate === null ? ' kWh' : ', ' + perDay(i.rate) + ' kWh/day')
}
function usageValue(i) {
  const value = element('strong', 'value', i.used < 0 ? 'Check total' : total(i.used))
  if (i.used >= 0) value.append(element('small', '', ' kWh'))
  return value
}
function drawOverview() {
  byId('overview').hidden = intervals.length < 2
  if (intervals.length < 2) return
  const last = intervals.at(-1)
  const latest = byId('latest')
  latest.replaceChildren(usageValue(last))
  if (last.kind !== 'normal') latest.append(badge(last))
  const sameYear = last.start.at.slice(0,4) === last.end.at.slice(0,4)
  const sameDay = last.start.at.slice(0,10) === last.end.at.slice(0,10)
  const period = sameDay ?
    date(last.end.at) + ', ' + last.start.at.slice(11) + ' → ' + last.end.at.slice(11) :
    (sameYear ? day : date)(last.start.at) + ' → ' + date(last.end.at)
  byId('range').textContent = period + ' · ' + duration(last.minutes)
  const shown = intervals.slice(Math.max(1, intervals.length - (narrowChart.matches ? 6 : 12)))
  const bars = byId('bars')
  bars.replaceChildren()
  const max = Math.max(median || 0, ...shown.map(i => i.rate)) || 1
  bars.style.setProperty('--number', shown.length)
  for (const i of shown) {
    const button = element('button', 'bar ' + i.kind)
    button.setAttribute('aria-label', 'View interval. ' + describe(i))
    button.title = describe(i)
    const column = element('span', 'column')
    column.style.height = (100 * i.rate / max) + '%'
    if (i.kind === 'drop') column.append(icon('warning'))
    else {
      const n = i.rate >= 999.5 ? compact.format(i.rate) :
        i.rate >= 100 ? Math.round(i.rate) :
        i.rate < 0.1 && i.rate > 0 ? '<0.1' : +i.rate.toFixed(1)
      column.append(element('span', 'bar-label', String(n)))
    }
    const endDate = i.end.at.slice(0,10)
    const sharedDate = shown.some(other => other !== i && other.end.at.startsWith(endDate))
    const label = sharedDate ? i.end.at.slice(11) : day(i.end.at)
    button.append(column, element('span', 'bar-date', label))
    button.onclick = () => showInterval(i)
    bars.append(button)
  }
  if (median) {
    const marker = element('div', 'marker')
    marker.style.bottom = (100 * median / max) + '%'
    bars.append(marker)
  }
  byId('median').textContent = median ? 'Median ' + perDay(median) : ''
  const scope = shown.length === 1 ? 'one interval' : shown.length + ' of ' + (intervals.length - 1) + ' intervals, oldest to newest'
  byId('chartScope').textContent = 'The chart shows ' + scope + '. Each bar is labeled by its end date or time. Select a bar for exact values.'
}
narrowChart.addEventListener('change', drawOverview)
byId('about').onclick = () => byId('method').showModal()
for (const btn of document.querySelectorAll('button.close')) btn.onclick = () => btn.closest('dialog').close()

function editButton(r, label) {
  const button = element('button', 'edit')
  button.append(icon('pencil'), element('span', '', 'Edit'))
  button.setAttribute('aria-label', label || 'Edit ' + r.at.replace('T', ' '))
  button.title = button.getAttribute('aria-label')
  button.onclick = () => {
    if (byId('detail').open) byId('detail').close()
    showEntry(r)
  }
  return button
}
function showInterval(i) {
  const m = book.meters.find(m => m.id === selected)
  byId('identity').textContent = m.id + ' · ' + m.name
  const result = byId('calculation')
  result.replaceChildren(usageValue(i))
  if (i.kind !== 'normal' && i.kind !== 'drop') result.append(badge(i))
  const equation = total(i.end.kWh) + ' − ' + total(i.start.kWh) + ' = ' + total(i.used) + ' kWh'
  result.append(element('p', '', equation))
  if (i.kind === 'drop') {
    result.append(element('p', 'drop', 'The total fell over ' + duration(i.minutes) +
      '. Check both readings for an error or a meter reset. Usage is unknown.'))
  } else {
    result.append(element('p', '', duration(i.minutes) + ' · ' + perDay(i.rate) + ' kWh/day'))
    if (flagged(i)) {
      const percent = Math.round(i.rate / median * 100)
      const factor = i.kind === 'high' ? (i.rate / median).toFixed(1) + '×' : (percent || '<1') + '% of'
      result.append(element('p', i.kind, factor + ' the median of ' + perDay(median) + ' kWh/day.'))
    }
  }
  const points = byId('endpoints')
  points.replaceChildren()
  for (const [r, name] of [[i.start,'Start'], [i.end,'End']]) {
    const row = element('div', 'endpoint')
    const data = element('div')
    data.append(element('div', 'muted', name + ' · ' + stamp(r)), element('strong', '', total(r.kWh) + ' kWh'))
    if (r.note) data.append(element('div', 'note', r.note))
    row.append(data, editButton(r, 'Edit ' + name.toLowerCase() + ' reading'))
    points.append(row)
  }
  byId('detail').showModal()
}

function renderRows() {
  const entries = byId('entries')
  entries.replaceChildren()
  const count = intervals.filter(flagged).length
  if (!count) onlyAlerts = false
  const filter = byId('filter')
  filter.hidden = !count
  filter.setAttribute('aria-pressed', String(onlyAlerts))
  filter.replaceChildren(icon(onlyAlerts ? 'x' : 'warning'),
    document.createTextNode(onlyAlerts ? 'Show all' : count + ' to review'))
  byId('count').textContent = onlyAlerts ? count + ' of ' + intervals.length : intervals.length
  for (const i of intervals.slice().reverse()) {
    if (onlyAlerts && !flagged(i)) continue
    const r = i.end
    const tr = entries.insertRow()
    tr.dataset.id = r.id
    tr.className = 'reading ' + i.kind
    const time = tr.insertCell()
    const dt = element('time', '', date(r.at))
    dt.dateTime = r.at
    dt.append(element('span', 'muted', r.at.slice(11)))
    time.append(dt)
    const amount = tr.insertCell()
    amount.className = 'num amount'
    amount.textContent = total(r.kWh)
    const usage = tr.insertCell()
    usage.className = 'num usage'
    const daily = tr.insertCell()
    daily.className = 'num average'
    if (i.start) {
      const button = element('button', 'view')
      button.setAttribute('aria-label', 'View interval. ' + describe(i))
      button.title = describe(i)
      const amount = element('strong', '', i.kind === 'drop' ? 'Check' : total(i.used))
      button.append(amount, icon('right'))
      button.onclick = () => showInterval(i)
      usage.append(button)
      const length = element('span', 'length', i.kind === 'drop' ?
        'Down ' + total(-i.used) + ' kWh' : duration(i.minutes))
      if (i.rate !== null) length.append(element('span', 'mobile-rate', ' at ' + perDay(i.rate) + '/day'))
      usage.append(length)
      daily.append(element('span', 'rate', i.rate === null ? '—' : perDay(i.rate)))
      if (i.kind !== 'normal') daily.append(badge(i))
    } else {
      usage.append(element('span', 'muted', 'First reading'))
      daily.textContent = '—'
    }
    const note = tr.insertCell()
    note.className = 'notes note'
    note.textContent = r.note
    const edit = tr.insertCell()
    edit.className = 'edit-cell'
    edit.append(editButton(r))
  }
}
byId('filter').onclick = () => {
  onlyAlerts = !onlyAlerts
  renderRows()
}
function draw() {
  choices(meter, selected)
  meter.disabled = !book.meters.length
  if (meter.disabled) meter.add(new Option('No meters', ''))
  byId('undo').disabled = !previous
  calculate()
  byId('empty').hidden = intervals.length > 0
  byId('emptyMessage').textContent = selected ?
    'Add the first reading for this meter to start tracking usage.' :
    'Choose Add reading to create your first meter.'
  byId('first').hidden = intervals.length !== 1
  const table = document.querySelector('table')
  table.hidden = !intervals.length
  table.classList.toggle('wide', intervals.some(i => i.end.kWh >= 100000))
  drawOverview()
  renderRows()
}
function preview() {
  const box = byId('preview')
  box.replaceChildren()
  box.hidden = true
  const at = byId('at'), value = byId('total')
  if (!target.value || !at.validity.valid) return
  const others = ordered(target.value).filter(r => r.id !== editing?.id)
  if (!others.length) return
  box.hidden = false
  const next = others.findIndex(r => r.at >= at.value)
  const before = others[(next === -1 ? others.length : next)-1], after = others[next]
  if (after?.at === at.value) {
    box.append(element('strong','drop','This meter has a reading at that time.'))
    return
  }
  const draft = { at:at.value, kWh:value.valueAsNumber }
  for (const [r, label] of [[before,'Previous'], [after,'Next']]) {
    if (!r) continue
    const line = element('div', 'compare')
    const neighbor = element('span', 'muted', label + ' · ' + stamp(r) + ' · ')
    neighbor.append(element('span', 'quantity', total(r.kWh) + ' kWh'))
    line.append(neighbor)
    if (value.validity.valid) {
      const i = r === before ? interval(before, draft) : interval(draft, after)
      const used = i.used < 0 ? 'Total falls by ' + total(-i.used) : total(i.used) + ' kWh used'
      line.append(element('strong', i.kind, used + (i.used < 0 ? ' kWh' : '') + ' in ' + duration(i.minutes)))
    }
    box.append(line)
  }
}

function persist(next, id, message) {
  localStorage.setItem(key, JSON.stringify(next))
  book = next
  selected = id
  onlyAlerts = false
  draw()
  statusLine.textContent = message
}
function change(next, id, message) {
  previous = { book, selected }
  persist(next, id, message)
}
byId('undo').onclick = () => {
  const snapshot = previous
  previous = undefined
  persist(snapshot.book, snapshot.selected, 'Last change undone.')
}
meter.onchange = () => {
  selected = meter.value
  onlyAlerts = false
  statusLine.textContent = ''
  draw()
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
  byId('at').value = row?.at ?? new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  byId('total').value = row?.kWh ?? ''
  byId('note').value = row?.note ?? ''
  target.onchange()
  editor.showModal()
  editor.scrollTop = 0
  if (target.value && matchMedia('(pointer: fine)').matches) {
    byId('total').focus()
    byId('total').select()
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
  const readings = book.readings.filter(r => r.id !== editing.id)
  editor.close()
  change({ ...book, readings }, selected, 'Reading deleted.')
}
byId('entry').oninput = event => {
  byId('error').textContent = ''
  if (['at', 'total'].includes(event.target.id)) preview()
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
  change({ ...book, meters, readings }, meterId, 'Reading saved.')
  const saved = Array.from(byId('entries').rows).find(tr => tr.dataset.id === id)
  saved.classList.add('saved')
  saved.querySelector('.edit').focus({preventScroll: true})
  saved.scrollIntoView({block:'nearest'})
}

const fileToggle = byId('fileToggle')
const files = byId('files')
function setFiles(open) {
  fileToggle.setAttribute('aria-expanded', String(open))
  files.classList.toggle('open', open)
}
fileToggle.onclick = () => setFiles(!files.classList.contains('open'))
document.addEventListener('click', event => {
  if (!fileToggle.contains(event.target)) setFiles(false)
})
document.addEventListener('focusin', event => {
  if (!fileToggle.contains(event.target) && !files.contains(event.target)) setFiles(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && files.classList.contains('open')) {
    setFiles(false)
    fileToggle.focus()
  }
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
    replace.returnValue = ''
    replace.showModal()
  } catch {
    statusLine.textContent = 'Could not open this meter log. Check the JSON file.'
  }
}
replace.onclose = () => {
  if (replace.returnValue === 'replace') change(incoming, incoming.meters[0]?.id, 'Log opened.')
}
draw()
