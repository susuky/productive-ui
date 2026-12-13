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

const meterLabel = m => m.id + ' · ' + m.name

function choices(select, id) {
  select.replaceChildren(...book.meters.map(m => new Option(meterLabel(m), m.id)))
  select.value = id ?? ''
}

const textNode = (tag, content, className = '') => {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = content
  return node
}
const decimal = value => value.toFixed(3)
const dayRate = value => value > 0 && value < .0005 ? '<0.001' : decimal(value)
const dateFormatter = new Intl.DateTimeFormat('en-US', {year:'numeric', month:'short', day:'numeric', timeZone:'UTC'})
const dateLabel = at => dateFormatter.format(new Date(at + 'Z'))
const timestamp = at => dateLabel(at) + ' · ' + at.slice(11)
const total = byId('total')
const at = byId('at')
const error = byId('error')
const preview = byId('preview')
const entries = byId('entries')
const jump = byId('jump')
const files = byId('files')
const changes = { high: '↑ High', low: '↓ Low', drop: '↓ Drop', flat: 'No change' }

function duration(minutes) {
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor(minutes % 1440 / 60)
  const rest = minutes % 60
  return [days && days + (days === 1 ? ' day' : ' days'), hours && hours + ' hr', rest && rest + ' min'].filter(Boolean).join(' ')
}

// Use the same wall clock for every property timestamp, independent of the viewer's time zone.
function analyze(readings, id) {
  const ordered = readings.filter(r => r.meterId === id).sort((a,b) => a.at.localeCompare(b.at))
  const rows = ordered.map((reading, index) => {
    const start = ordered[index - 1]
    if (!start) return { reading }
    const minutes = (Date.parse(reading.at + 'Z') - Date.parse(start.at + 'Z')) / 60000
    const used = (Math.round(reading.kWh * 1000) - Math.round(start.kWh * 1000)) / 1000
    const rate = used < 0 ? null : used * 1440 / minutes
    return { reading, start, used, minutes, rate }
  })
  const positive = rows.map(x => x.rate).filter(x => x > 0).sort((a,b) => a-b)
  const i = Math.floor(positive.length / 2)
  const median = !positive.length ? null : positive.length % 2 ? positive[i] : (positive[i - 1] + positive[i]) / 2
  for (const row of rows) {
    if (!row.start) continue
    if (row.used < 0) row.flag = 'drop'
    else if (!row.used) row.flag = 'flat'
    else if (positive.length >= 3 && row.rate >= median * 2) row.flag = 'high'
    else if (positive.length >= 3 && row.rate <= median / 2) row.flag = 'low'
  }
  return { rows, median, max: positive.at(-1) }
}

function drawRow(data, median, max) {
  const {reading:r, start, used, minutes, rate, flag} = data
  const tr = entries.insertRow()
  tr.dataset.id = r.id
  tr.className = flag || ''
  const when = tr.insertCell()
  when.className = 'time'
  const stamp = textNode('time', dateLabel(r.at))
  stamp.dateTime = r.at
  stamp.append(textNode('span', r.at.slice(11), 'clock'))
  when.append(stamp)

  const cumulative = tr.insertCell()
  cumulative.className = 'amount'
  cumulative.append(textNode('span', 'Total ', 'mobile'), textNode('span', decimal(r.kWh)), textNode('span',' kWh','mobile'))
  const delta = tr.insertCell()
  delta.className = 'used'
  const daily = tr.insertCell()
  daily.className = 'rate'
  if (!start) {
    delta.append(textNode('span','First reading','initial'))
    daily.append(textNode('span','—','initial'))
  } else {
    const from = 'Since ' + timestamp(start.at) + ' · ' + decimal(start.kWh) + ' kWh'
    delta.title = from
    const value = textNode('strong',decimal(used))
    value.append(textNode('span', ' kWh', 'mobile'))
    delta.append(value, textNode('span', ' in ' + duration(minutes), 'gap'), textNode('span',from,'sr'))
    const chart = textNode('div','','chart')
    if (flag) {
      chart.append(textNode('span', changes[flag], 'flag'))
      if (rate !== null) delta.append(textNode('span', changes[flag], 'mobile flag'))
    }
    if (rate !== null) {
      const track = textNode('span','','track')
      track.setAttribute('aria-hidden','true')
      if (max) {
        track.style.setProperty('--width', 100 * rate/max + '%')
        track.style.setProperty('--mark', 100 * median/max + '%')
      }
      const dailyValue = textNode('span',dayRate(rate),'value')
      dailyValue.append(textNode('span',' kWh/day','mobile'))
      chart.append(track,dailyValue)
    } else {
      chart.append(textNode('span','Check both totals','reason'))
    }
    daily.append(chart)
  }
  const note = tr.insertCell()
  note.className = 'notes'
  note.textContent = r.note
  const editCell = tr.insertCell()
  editCell.className = 'edit'
  const button = document.createElement('button')
  button.innerHTML = '<svg aria-hidden="true"><use href="#i-edit"/></svg><span>Edit</span>'
  button.setAttribute('aria-label', 'Edit ' + r.at.replace('T', ' '))
  button.onclick = () => showEntry(r)
  editCell.append(button)
  tr.onclick = event => {
    if (!event.target.closest('button') && getSelection().isCollapsed) button.click()
  }
  return button
}

function reveal(button) {
  if (!button) return
  button.focus({preventScroll:true})
  const bounds = button.closest('tr')?.getBoundingClientRect() || button.getBoundingClientRect()
  if (bounds.top < document.querySelector('header').getBoundingClientRect().bottom || bounds.bottom > innerHeight) {
    button.scrollIntoView({block:'center'})
  }
}

function draw(revealId) {
  choices(meter,selected)
  meter.disabled = !book.meters.length
  const current = book.meters.find(m => m.id === selected)
  document.querySelector('.selected').textContent = current ? meterLabel(current) : 'No meters'
  byId('undo').disabled = !previous
  const { rows, median, max } = analyze(book.readings, selected)
  entries.replaceChildren()
  entries.style.setProperty('--number-width', Math.max(6, max ? dayRate(max).length : 0) + 'ch')
  byId('empty').hidden = rows.length > 0
  byId('empty').textContent = current ? 'No readings yet. Add a reading to start tracking usage.' : 'Add a reading to create your first meter.'
  document.querySelector('table').hidden = !rows.length
  byId('history').textContent = rows.length + (rows.length === 1 ? ' reading' : ' readings')
  const benchmark = byId('benchmark')
  benchmark.textContent = median === null ? 'How usage works' : 'Median ' + dayRate(median) + ' kWh/day'
  benchmark.classList.toggle('marked',median !== null)
  const flagged = []
  let focus
  for (const row of rows.reverse()) {
    const button = drawRow(row,median,max)
    if (row.reading.id === revealId) focus = button
    if (row.flag && row.flag !== 'flat') flagged.push(button)
  }
  let next = 0
  jump.hidden = !flagged.length
  jump.textContent = flagged.length + ' to check ↓'
  jump.onclick = () => { reveal(flagged[next]); next = (next + 1) % flagged.length }
  reveal(focus)
}

function commit(next, id, message, revealId, undoId, undo = false) {
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    const warning = editor.open ? error : replace.open ? byId('incoming') : statusLine
    warning.textContent = 'Could not save. Free up browser storage and try again.'
    return
  }
  previous = undo ? undefined : { book, selected, undoId }
  if (editor.open) editor.close()
  if (replace.open) replace.close()
  book = next
  selected = id
  statusLine.textContent = message
  draw(revealId)
  if (!revealId) reveal(meter.disabled ? byId('add') : meter)
}

byId('undo').onclick = () => {
  commit(previous.book, previous.selected, 'Last change undone.', previous.undoId, null, true)
}
meter.onchange = () => {
  selected = meter.value
  statusLine.textContent = ''
  draw()
}
byId('about').onclick = () => byId('method').showModal()
const closeFiles = () => files.setAttribute('aria-expanded','false')
files.onclick = () => files.setAttribute('aria-expanded', String(files.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && files.getAttribute('aria-expanded') === 'true') {
    closeFiles()
    files.focus()
  }
})
document.addEventListener('click',e => {
  if (files.contains(e.target)) return
  if (files.getAttribute('aria-expanded') === 'true' && byId('fileActions').contains(e.target)) files.focus()
  closeFiles()
})
document.addEventListener('focusin',e => {
  if (!files.contains(e.target) && !byId('fileActions').contains(e.target)) closeFiles()
})

// Show both intervals touching the draft, including inserts and moves.
function updatePreview() {
  preview.replaceChildren()
  if (!target.value || at.value.length !== 16 || !at.validity.valid) return
  const other = book.readings.filter(r => r.id !== editing?.id && r.meterId === target.value)
  if (other.some(r => r.at === at.value)) {
    preview.append(textNode('span','This meter has a reading at that time.','warning'))
    return
  }
  const draft = { at:at.value, meterId:target.value, kWh:total.valueAsNumber }
  const valid = total.validity.valid
  const {rows} = analyze([...other, draft],target.value)
  const index = rows.findIndex(row => row.reading === draft)
  function neighbor(label, point, interval) {
    const part = textNode('div','','neighbor')
    const endpoint = textNode('span', label + ' ' + timestamp(point.at) + ' · ')
    endpoint.append(textNode('span', decimal(point.kWh) + '\u00a0kWh'))
    part.append(endpoint)
    if (valid) {
      const result = textNode('b', decimal(interval.used) + ' kWh in ' + duration(interval.minutes))
      if (interval.flag) {
        part.classList.add(interval.flag)
        result.append(textNode('span', changes[interval.flag], 'flag'))
      }
      part.append(result)
    }
    preview.append(part)
  }
  if (index > 0) neighbor('From',rows[index-1].reading,rows[index])
  if (rows[index+1]) neighbor('To',rows[index+1].reading,rows[index+1])
  if (!index) preview.prepend(textNode('span','First reading on this meter.'))
}

function showEntry(row) {
  editing = row
  byId('title').textContent = row ? 'Edit reading' : 'Add reading'
  byId('remove').hidden = !row
  error.textContent = ''
  choices(target, selected)
  target.add(new Option('New meter…', ''))
  byId('newName').value = byId('newId').value = ''
  const now = new Date()
  at.value = row?.at ?? new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  total.value = row ? decimal(row.kWh) : ''
  byId('note').value = row?.note ?? ''
  target.onchange()
  editor.showModal()
  document.querySelector('.fields').scrollTop = 0
  if (!target.value) byId('newId').focus()
  else { total.focus(); total.select() }
}
byId('add').onclick = () => showEntry()
byId('cancel').onclick = () => editor.close()
target.onchange = () => {
  byId('newMeter').hidden = !!target.value
  byId('newId').required = byId('newName').required = !target.value
  updatePreview()
}
byId('remove').onclick = () => {
  const rows = analyze(book.readings,selected).rows
  const index = rows.findIndex(row => row.reading.id === editing.id)
  const neighbor = rows[index + 1] ?? rows[index - 1]
  const readings = book.readings.filter(r => r.id !== editing.id)
  commit({ ...book, readings }, selected, 'Reading deleted.', neighbor?.reading.id, editing.id)
}
byId('entry').oninput = e => {
  error.textContent = ''
  if (e.target === at || e.target === total) updatePreview()
}
byId('entry').onsubmit = event => {
  event.preventDefault()
  const meterId = target.value || byId('newId').value.trim()
  let meters = book.meters
  if (!target.value) {
    const name = byId('newName').value.trim()
    if (!name || !meterId) {
      error.textContent = 'Enter a meter ID and name.'
      byId(!meterId ? 'newId' : 'newName').focus()
      return
    }
    if (meters.some(m => m.id === meterId)) {
      error.textContent = 'That meter ID is in use.'
      byId('newId').focus()
      return
    }
    meters = [...meters, { id: meterId, name }]
  }
  if (at.value.length !== 16) {
    error.textContent = 'Use a four-digit year and time to the minute.'
    at.focus()
    return
  }
  if (book.readings.some(r => r.id !== editing?.id && r.meterId === meterId && r.at === at.value)) {
    preview.replaceChildren()
    error.textContent = 'This meter has a reading at that time.'
    at.focus()
    return
  }
  let sequence = book.readings.length + 1
  while (book.readings.some(r => r.id === 'r-' + sequence)) sequence++
  const id = editing?.id ?? 'r-' + sequence
  const typed = byId('note').value
  const note = editing?.note.replace(/\r\n?/g, '\n') === typed ? editing.note : typed
  const row = { ...editing, id, meterId, at:at.value, kWh:total.valueAsNumber, note }
  const readings = editing ? book.readings.map(r => r.id === id ? row : r) : [...book.readings, row]
  commit({ ...book, meters, readings }, meterId, 'Reading saved.', id, editing?.id)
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
byId('keep').onclick = () => replace.close()
byId('confirm').onsubmit = e => {
  e.preventDefault()
  commit(incoming, incoming.meters[0]?.id, 'Log opened.')
}
draw()
