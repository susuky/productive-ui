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

// Work in the meter's wall-clock minutes, independent of the browser's time zone.
function interval(start, end) {
  if (!start) return { end }
  const minutes = (Date.parse(end.at + 'Z') - Date.parse(start.at + 'Z')) / 60000
  // Keep differences in Wh and rates in Wh/day through the comparison and rounding.
  const wh = Math.round(end.kWh * 1000) - Math.round(start.kWh * 1000)
  const used = wh / 1000
  const rate = wh >= 0 ? wh * 1440 / minutes : null
  return { start, end, used, minutes, rate }
}

function analyze(rows) {
  const entries = rows.sort((a,b) => a.at.localeCompare(b.at)).map((r,i,all) => interval(all[i - 1], r))
  const rates = entries.map(i => i.rate).filter(n => n > 0).sort((a,b) => a - b)
  const mid = Math.floor(rates.length / 2)
  const typical = rates.length < 3 ? null : rates.length % 2 ? rates[mid] : (rates[mid - 1] + rates[mid]) / 2
  const peak = rates.at(-1)
  for (const entry of entries) {
    if (entry.used < 0) entry.issue = 'Drop'
    if (!typical || !entry.rate) continue
    const ratio = entry.rate / typical
    if (ratio >= 2) entry.issue = 'High'
    if (ratio <= .5) entry.issue = 'Low'
    if (entry.issue) {
      entry.factor = ratio >= 2 ? ratio.toFixed(1) + '×' : (ratio < .01 ? '<1%' : Math.round(ratio * 100) + '%')
    }
  }
  return { entries, typical, peak, positive: rates.length }
}

function duration(minutes) {
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor(minutes / 60) % 24
  return [days && days + 'd', hours && hours + 'h', minutes % 60 && minutes % 60 + 'm'].filter(Boolean).join(' ')
}

function stamp(row) { return row.at.replace('T', ' ') }
function dailyValue(wh) {
  return wh > 0 && wh < .5 ? '<0.001' : (Math.round(wh) / 1000).toFixed(3)
}
function issueText(i) { return i.factor ? i.issue + ' · ' + i.factor : i.issue }
function span(container, className, text) {
  const element = document.createElement('span')
  element.className = className
  element.textContent = text ?? ''
  container.append(element)
  return element
}

function addRow(interval, peak, body) {
  const { start, end, minutes, used, rate, issue } = interval
  const tr = body.insertRow()
  if (issue) tr.className = issue === 'Drop' ? 'drop' : 'alert'
  const time = tr.insertCell()
  time.className = 'date'
  time.textContent = stamp(end)
  const total = tr.insertCell()
  total.className = 'amount total'
  total.textContent = end.kWh.toFixed(3)
  const consumption = tr.insertCell()
  consumption.className = 'amount used'
  const daily = tr.insertCell()
  daily.className = 'daily'
  if (start) {
    consumption.title = 'Since ' + stamp(start) + ' (' + start.kWh.toFixed(3) + ' kWh)'
    consumption.textContent = used.toFixed(3)
    span(consumption, 'period', 'in ' + duration(minutes))
    const line = span(daily, 'rateLine')
    if (used < 0) {
      span(line, 'issue', 'Drop')
      span(line, 'reason', 'Check totals')
    } else {
      const track = span(line, 'track')
      track.setAttribute('aria-hidden', 'true')
      if (rate) span(track, 'bar').style.width = rate / peak * 100 + '%'
      const value = span(line, 'rate', dailyValue(rate))
      span(value, 'phoneUnit', ' kWh/day')
      if (issue) span(line, 'issue', issueText(interval))
      if (used === 0) span(line, 'reason', 'No change')
    }
  } else {
    span(consumption, 'first', 'First')
    span(daily, 'reason', 'Starting total')
  }
  if (reviewOnly) {
    const from = document.createElement('button')
    from.className = 'from'
    from.textContent = 'From ' + stamp(start) + ' · ' + start.kWh.toFixed(3) + ' kWh'
    from.setAttribute('aria-label', from.textContent + '. Edit previous reading')
    from.onclick = () => showEntry(start)
    daily.append(from)
  }
  const note = tr.insertCell()
  note.className = 'notes'
  note.textContent = end.note
  const button = document.createElement('button')
  button.textContent = 'Edit'
  button.setAttribute('aria-label', 'Edit ' + stamp(end))
  button.onclick = () => showEntry(end)
  tr.insertCell().append(button)
  return button
}

let reviewOnly = false
const filter = byId('filter')
function draw(focusId) {
  choices(meter, selected)
  meter.disabled = !book.meters.length
  byId('undo').disabled = !previous
  const { entries, typical, peak, positive } = analyze(book.readings.filter(r => r.meterId === selected))
  const issues = entries.filter(i => i.issue)
  if (!issues.length) reviewOnly = false
  const rows = reviewOnly ? issues : entries
  const body = byId('entries')
  body.replaceChildren()
  body.style.setProperty('--marker', typical ? 'min(' + typical / peak * 100 + '%, 100% - 2px)' : '-20px')
  byId('empty').hidden = entries.length > 0
  byId('empty').textContent = book.meters.length ? 'No readings yet.' : 'Add a reading to start your first meter.'
  byId('log').hidden = byId('summary').hidden = !entries.length
  byId('count').textContent = (reviewOnly ? rows.length + ' of ' : '') + entries.length + (entries.length === 1 ? ' reading' : ' readings')
  const description = typical ? 'Typical ' + dailyValue(typical) + ' kWh/day' : 'How usage works'
  byId('typical').textContent = description
  byId('about').setAttribute('aria-label', description + '. About usage and alerts')
  byId('basis').textContent = typical
    ? 'Typical use is ' + dailyValue(typical) + ' kWh/day, the median of this meter’s ' + positive + ' positive daily rates. The tick on each bar marks that value.'
    : 'High and low comparisons start after three intervals with positive use. This meter has ' + positive + '.'
  filter.hidden = !issues.length
  filter.textContent = reviewOnly ? 'Show all' : issues.length + ' to review'
  filter.setAttribute('aria-pressed', String(reviewOnly))
  let focus
  for (const item of rows.reverse()) {
    const button = addRow(item, peak, body)
    if (item.end.id === focusId) focus = button
  }
  if (focus) {
    focus.closest('tr').classList.add('changed')
    focus.focus({ preventScroll: true })
    focus.scrollIntoView({ block: 'nearest' })
  }
}

filter.onclick = () => {
  reviewOnly = !reviewOnly
  draw()
}
byId('about').onclick = () => byId('method').showModal()

const files = byId('files')
function closeFiles() { files.setAttribute('aria-expanded', 'false') }
files.onclick = () => files.setAttribute('aria-expanded', String(files.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', e => {
  if (!files.contains(e.target)) closeFiles()
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && files.getAttribute('aria-expanded') === 'true') {
    closeFiles()
    files.focus()
  }
})
document.querySelector('header').addEventListener('focusout', e => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closeFiles()
})

function persist(next, id, message, snapshot, focusId) {
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    const notice = editor.open ? byId('error') : statusLine
    notice.textContent = 'Could not save. Check the available storage in this browser.'
    return
  }
  if (editor.open) editor.close()
  book = next
  previous = snapshot
  selected = id
  reviewOnly = false
  draw(focusId)
  statusLine.textContent = message
}
function change(next, id, message, focusId) {
  persist(next, id, message, { book, selected }, focusId)
}
byId('undo').onclick = () => {
  persist(previous.book, previous.selected, 'Last change undone.')
}
meter.onchange = () => {
  selected = meter.value
  reviewOnly = false
  statusLine.textContent = ''
  draw()
}

function preview() {
  const box = byId('preview')
  box.replaceChildren()
  if (!target.value) return
  const at = byId('at').value
  if (at.length !== 16) return
  const other = book.readings.filter(r => r.meterId === target.value && r.id !== editing?.id)
  if (other.some(r => r.at === at)) {
    span(box, 'conflict', 'This meter has a reading at that time.')
    return
  }
  if (!other.length) {
    box.textContent = 'First reading for this meter.'
    return
  }
  const total = byId('total')
  const valid = total.validity.valid
  const current = { at, kWh: valid ? total.valueAsNumber : 0 }
  const { entries } = analyze([...other, current])
  const pos = entries.findIndex(i => i.end === current)
  const show = (item, neighbor, prefix) => {
    const line = span(box, 'neighbor')
    const ref = span(line, 'reference', prefix + ' ' + stamp(neighbor))
    span(ref, 'sub', neighbor.kWh.toFixed(3) + ' kWh · ' + duration(item.minutes))
    if (valid) {
      const result = span(line, item.issue === 'Drop' ? 'result conflict' : 'result', item.used.toFixed(3) + ' kWh')
      const detail = item.issue ? issueText(item) : dailyValue(item.rate) + ' kWh/day'
      span(result, item.issue ? 'sub issue' : 'sub', detail)
    }
  }
  if (pos > 0) show(entries[pos], entries[pos - 1].end, 'Since')
  if (pos + 1 < entries.length) show(entries[pos + 1], entries[pos + 1].end, 'To')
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
  change({ ...book, readings }, selected, 'Reading deleted.')
  if (!editor.open) byId('undo').focus()
}
byId('entry').oninput = event => {
  byId('error').textContent = ''
  if (event.target.id === 'at' || event.target.id === 'total') preview()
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
  if (at.length !== 16) {
    error.textContent = 'Use a four-digit year and a time to the minute.'
    return
  }
  if (book.readings.some(r => r.id !== editing?.id && r.meterId === meterId && r.at === at)) {
    byId('preview').replaceChildren()
    error.textContent = 'This meter has a reading at that time.'
    return
  }
  let sequence = book.readings.length + 1
  while (book.readings.some(r => r.id === 'r-' + sequence)) sequence++
  const id = editing?.id ?? 'r-' + sequence
  const note = byId('note').value
  const row = {
    ...editing, id, meterId, at, kWh: byId('total').valueAsNumber,
    note: editing?.note.replace(/\r\n?/g, '\n') === note ? editing.note : note
  }
  const readings = editing ? book.readings.map(r => r.id === id ? row : r) : [...book.readings, row]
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
