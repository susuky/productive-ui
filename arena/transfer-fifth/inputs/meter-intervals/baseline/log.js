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

function draw() {
  choices(meter, selected)
  meter.disabled = !book.meters.length
  byId('undo').disabled = !previous
  const list = book.readings.filter(r => r.meterId === selected).sort((a,b) => b.at.localeCompare(a.at))
  byId('entries').replaceChildren()
  byId('empty').hidden = list.length > 0
  for (const r of list) {
    const tr = byId('entries').insertRow()
    const time = tr.insertCell()
    time.textContent = r.at.replace('T', ' ')
    const mobileNote = document.createElement('span')
    mobileNote.className = 'shortNote'
    mobileNote.textContent = r.note
    time.append(mobileNote)
    const total = tr.insertCell()
    total.className = 'amount'
    total.textContent = r.kWh.toFixed(3)
    const note = tr.insertCell()
    note.className = 'notes'
    note.textContent = r.note
    const button = document.createElement('button')
    button.textContent = 'Edit'
    button.setAttribute('aria-label', 'Edit ' + r.at.replace('T', ' '))
    button.onclick = () => showEntry(r)
    tr.insertCell().append(button)
  }
}

function persist(next, id, message) {
  localStorage.setItem(key, JSON.stringify(next))
  book = next
  selected = id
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
  target.onchange()
  byId('newName').value = byId('newId').value = ''
  const now = new Date()
  byId('at').value = row?.at ?? new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  byId('total').value = row?.kWh ?? ''
  byId('note').value = row?.note ?? ''
  editor.showModal()
}
byId('add').onclick = () => showEntry()
byId('cancel').onclick = () => editor.close()
target.onchange = () => {
  byId('newMeter').hidden = !!target.value
  byId('newId').required = byId('newName').required = !target.value
}
byId('remove').onclick = () => {
  const readings = book.readings.filter(r => r.id !== editing.id)
  editor.close()
  change({ ...book, readings }, selected, 'Reading deleted.')
}
byId('entry').oninput = () => { byId('error').textContent = '' }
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
  const row = { id, meterId, at, kWh: byId('total').valueAsNumber, note: byId('note').value }
  const readings = editing ? book.readings.map(r => r.id === id ? row : r) : [...book.readings, row]
  editor.close()
  change({ meters, readings }, meterId, 'Reading saved.')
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
