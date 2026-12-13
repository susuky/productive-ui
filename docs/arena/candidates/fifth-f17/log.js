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

// All interval data is derived from readings, never added to storage or exports.
const stamp = row => row.at.replace('T', ' ')
const newestFirst = (a, b) => b.at.localeCompare(a.at)
const format = amount => amount.toFixed(3)
const daily = rate => rate > 0 && rate < .001 ? '<0.001' : format(Math.round(rate * 1000) / 1000)

function interval(start, end) {
  // Read the property's wall clock without applying the browser's time zone.
  const minutes = (Date.parse(end.at + 'Z') - Date.parse(start.at + 'Z')) / 60000
  const wh = Math.round(end.kWh * 1000) - Math.round(start.kWh * 1000)
  const used = wh / 1000
  return { start, end, minutes, used, rate: wh < 0 ? null : wh * 1440 / (1000 * minutes) }
}

function duration(minutes) {
  const d = Math.floor(minutes / 1440)
  const h = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  if (d && !h && !m) return d === 1 ? '1 day' : d + ' days'
  return [d && d + 'd', h && h + 'h', m && m + 'm'].filter(Boolean).join(' ')
}

function analyze(rows) {
  const spans = rows.map((row, i) => rows[i+1] ? interval(rows[i+1], row) : null)
  const rates = spans.map(s => s?.rate).filter(r => r > 0).sort((a, b) => a - b)
  const i = Math.floor(rates.length / 2)
  const median = rates.length < 3 ? null : rates.length % 2 ? rates[i] : (rates[i-1] + rates[i]) / 2
  const flags = []
  for (const s of spans) {
    if (!s) continue
    if (s.used < 0) s.flag = 'Drop'
    else if (median && s.rate >= 2 * median) s.flag = 'High'
    else if (median && s.rate > 0 && s.rate <= median / 2) s.flag = 'Low'
    if (s.flag) flags.push(s)
  }
  return { spans, median, flags, max: rates.at(-1) }
}

function element(tag, className, text) {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (text !== undefined) el.textContent = text
  return el
}

let rows, stats
const detail = byId('detail')
byId('guide').onclick = () => byId('help').showModal()
byId('review').onclick = () => inspect(stats.flags[0])
byId('closeDetail').onclick = () => detail.close()

function inspect(span) {
  const pair = byId('pair')
  const { used, rate, minutes, flag } = span
  const position = stats.flags.indexOf(span)
  const meterInfo = book.meters.find(m => m.id === selected)
  const heading = element('div', 'interval' + (rate === null ? ' fall' : flag ? ' alert' : ''))
  heading.append(element('strong', '', (flag ? flag + ' · ' : '') + format(used) + ' kWh in ' + duration(minutes)))
  if (rate === null) {
    heading.append(element('div', '', 'The total fell. Check both readings or look for a meter reset.'))
  } else {
    const rateText = rate ? daily(rate) + ' kWh/day' : 'No change · 0.000 kWh/day'
    heading.append(element('div', '', rateText))
    if (stats.median) {
      const typical = daily(stats.median) + ' kWh/day'
      const ratio = rate / stats.median
      const comparison = ratio < 0.01 ? '<1%' : Math.round(ratio * 100) + '%'
      const message = flag ? comparison + ' of the typical ' + typical : 'Typical ' + typical
      heading.append(element('div', '', message))
    }
  }
  pair.replaceChildren(element('p', 'meterName', meterInfo.id + ' · ' + meterInfo.name), heading)
  for (const [label, row] of [['From', span.start], ['To', span.end]]) {
    const line = element('div', 'endpoint')
    const time = element('div', 'muted', label + ' ' + stamp(row))
    const value = element('strong', '', format(row.kWh) + ' kWh')
    const edit = element('button', '', 'Edit')
    edit.setAttribute('aria-label', 'Edit ' + stamp(row))
    edit.onclick = () => { detail.close(); showEntry(row) }
    line.append(time, value, edit)
    if (row.note) line.append(element('div', 'notes', row.note))
    pair.append(line)
  }
  const next = byId('next')
  next.hidden = position < 0 || stats.flags.length < 2
  if (!next.hidden) {
    next.textContent = 'Next change (' + (position + 1) + '/' + stats.flags.length + ')'
    next.onclick = () => { inspect(stats.flags[(position + 1) % stats.flags.length]); next.focus() }
  }
  if (!detail.open) detail.showModal()
  detail.scrollTop = 0
}

function drawUsage(tr, span, row) {
  const usage = tr.insertCell()
  usage.className = 'amount usage'
  const pace = tr.insertCell()
  pace.className = 'pace'
  if (!span) {
    usage.append(element('span', 'muted', 'First reading'))
    return
  }
  const { used, flag, minutes, rate } = span
  if (flag) tr.className = flag === 'Drop' ? 'drop' : 'unusual'
  const inspectButton = element('button', 'difference')
  inspectButton.setAttribute('aria-haspopup', 'dialog')
  const value = format(used)
  inspectButton.append(element('span', 'value', value), element('span', 'duration', duration(minutes)))
  const description = value + ' kWh from ' + stamp(span.start) + ' to ' + stamp(row)
  inspectButton.title = description
  inspectButton.setAttribute('aria-label', 'View interval, ' + (flag ? flag + ', ' : '') + description)
  inspectButton.onclick = () => inspect(span)
  usage.append(inspectButton)
  const line = element('div', 'rate')
  if (rate === null) {
    line.append(element('strong', 'flag', 'Drop'), element('span', 'reason', 'Check the totals'))
  } else {
    const track = element('span', 'track')
    track.setAttribute('aria-hidden', 'true')
    const bar = element('span', 'bar')
    bar.style.width = (rate ? 100 * rate / stats.max : 0) + '%'
    track.append(bar)
    const amount = element('span', 'daily', daily(rate))
    amount.append(element('span', 'unit', ' kWh/day'))
    line.append(track, amount)
    if (flag || !rate) line.append(element('span', flag ? 'flag' : 'muted', flag || 'No change'))
  }
  pace.append(line)
}

function draw(focusId) {
  choices(meter, selected)
  meter.disabled = !book.meters.length
  if (meter.disabled) meter.add(new Option('No meters', ''))
  byId('undo').disabled = !previous
  rows = book.readings.filter(r => r.meterId === selected).sort(newestFirst)
  stats = analyze(rows)
  const { flags, median } = stats
  byId('summary').hidden = !rows.length
  byId('typical').textContent = median ? 'Typical ' + daily(median) + ' kWh/day' : 'How usage works'
  byId('review').hidden = !flags.length
  byId('review').textContent = flags.length + ' to review ›'
  byId('log').hidden = !rows.length
  byId('empty').hidden = !!rows.length
  byId('empty').textContent = meter.disabled ? 'No meters yet. Add a reading to create one.' : 'No readings yet. Add the first total for this meter.'
  const body = byId('entries')
  body.replaceChildren()
  let focus
  rows.forEach((r, i) => {
    const tr = body.insertRow()
    const time = element('time')
    time.dateTime = r.at
    time.append(r.at.slice(0, 10), element('span', 'clock', ' ' + r.at.slice(11)))
    tr.insertCell().append(time)
    const total = tr.insertCell()
    total.className = 'amount'
    total.textContent = format(r.kWh)
    drawUsage(tr, stats.spans[i], r)
    const note = tr.insertCell()
    note.className = 'notes'
    note.textContent = r.note
    const button = element('button', '', 'Edit')
    button.setAttribute('aria-label', 'Edit ' + stamp(r))
    button.onclick = () => showEntry(r)
    const action = tr.insertCell()
    action.className = 'edit'
    action.append(button)
    if (r.id === focusId) focus = button
  })
  if (focus) focus.focus()
}

function persist(next, id, message, focusId, undo = false) {
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    const messageArea = editor.open ? byId('error') : statusLine
    messageArea.textContent = 'Could not save to this browser. Check available storage.'
    return
  }
  previous = undo ? undefined : { book, selected }
  if (editor.open) editor.close()
  book = next
  selected = id
  draw(focusId)
  statusLine.textContent = message
}
byId('undo').onclick = () => {
  persist(previous.book, previous.selected, 'Last change undone.', undefined, true)
  meter.focus()
}
meter.onchange = () => {
  selected = meter.value
  statusLine.textContent = ''
  draw()
}

const fileButton = byId('files')
const closeFiles = () => fileButton.setAttribute('aria-expanded', 'false')
fileButton.onclick = () => fileButton.setAttribute('aria-expanded', fileButton.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', e => {
  if (!fileButton.contains(e.target)) closeFiles()
})
byId('fileTools').onkeydown = e => {
  if (e.key === 'Escape') { closeFiles(); fileButton.focus() }
}
byId('fileTools').onfocusout = e => {
  if (e.relatedTarget && !byId('fileTools').contains(e.relatedTarget)) closeFiles()
}

function preview() {
  const box = byId('preview')
  box.replaceChildren()
  const at = byId('at').value
  const total = byId('total')
  if (!at || !byId('at').validity.valid) return
  const id = target.value
  // Reuse the same calculations as the log for a proposed insertion or move.
  const meterRows = id === selected ? rows : book.readings.filter(r => r.meterId === id)
  const proposed = meterRows.filter(r => r !== editing)
  const conflict = proposed.find(r => r.at === at)
  if (conflict) {
    box.textContent = 'Already recorded at this time · ' + format(conflict.kWh) + ' kWh'
    return
  }
  const draft = { at, kWh: total.valueAsNumber }
  if (!proposed.length) {
    box.textContent = 'First reading for this meter.'
    return
  }
  proposed.push(draft)
  proposed.sort(newestFirst)
  const index = proposed.indexOf(draft)
  const spans = total.validity.valid ? analyze(proposed).spans : []
  const adjacent = [
    ['From', proposed[index + 1], spans[index]],
    ['To', proposed[index - 1], spans[index - 1]]
  ]
  for (const [label, row, span] of adjacent) {
    if (!row) continue
    const line = element('div', 'neighbor')
    line.append(element('span', '', label + ' ' + stamp(row) + ' · ' + format(row.kWh) + ' kWh'))
    if (span) {
      const text = format(span.used) + ' kWh in ' + duration(span.minutes)
      const style = span.used < 0 ? 'warning' : span.flag ? 'unusualRate' : ''
      line.append(element('strong', style, span.flag ? span.flag + ' · ' + text : text))
    }
    box.append(line)
  }
}

function showEntry(row) {
  editing = row
  byId('title').textContent = row ? 'Edit reading' : 'Add reading'
  byId('remove').hidden = !row
  byId('error').textContent = ''
  choices(target, selected)
  target.add(new Option('New meter…', ''))
  target.onchange()
  byId('newName').value = byId('newId').value = ''
  const now = new Date()
  byId('at').value = row?.at ?? new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  byId('total').value = row?.kWh ?? ''
  byId('note').value = row?.note ?? ''
  preview()
  editor.showModal()
  byId('entry').querySelector('.fields').scrollTop = 0
  if (row) {
    byId('total').focus()
    byId('total').select()
  }
}
byId('add').onclick = () => showEntry()
byId('cancel').onclick = () => editor.close()
target.onchange = () => {
  byId('newMeter').hidden = !!target.value
  byId('newId').required = byId('newName').required = !target.value
}
byId('remove').onclick = () => {
  const readings = book.readings.filter(r => r.id !== editing.id)
  const index = rows.indexOf(editing)
  const next = rows[index + 1] || rows[index - 1]
  persist({ ...book, readings }, selected, 'Reading deleted.', next?.id)
  if (!editor.open && !next) byId('add').focus()
}
byId('entry').oninput = event => {
  byId('error').textContent = ''
  if (event.target !== byId('note')) preview()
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
  persist({ ...book, meters, readings }, meterId, 'Reading saved.', id)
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
  if (replace.returnValue === 'replace') persist(incoming, incoming.meters[0]?.id, 'Log opened.')
}
draw()
