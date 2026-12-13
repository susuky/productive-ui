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
let flagsOnly = false
const detail = byId('detail')
const labels = { high: '↑ High', low: '↓ Low', flat: 'Flat', drop: 'Drop' }
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

function el(tag, cls, text) {
  const item = document.createElement(tag)
  if (cls) item.className = cls
  if (text != null) item.textContent = text
  return item
}

function icon(name) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(node.namespaceURI, 'use')
  use.setAttribute('href', '#' + name)
  node.setAttribute('aria-hidden', 'true')
  node.append(use)
  return node
}

function day(at, year = true) {
  const [y, m, d] = at.slice(0, 10).split('-')
  return months[Number(m)-1] + ' ' + Number(d) + (year ? ', ' + y : '')
}
const stamp = at => day(at) + ' · ' + at.slice(11)
const format = value => value == null ? '—' : value > 0 && value < .0005 ? '<0.001' : value.toFixed(3)

function duration(minutes, short = false) {
  const d = Math.floor(minutes / 1440)
  const h = Math.floor(minutes % 1440 / 60)
  const m = minutes % 60
  const part = (v, unit) => !v ? '' : short ? v + unit[0] : v + ' ' + unit + (v === 1 ? '' : 's')
  return [part(d, 'day'), part(h, 'hour'), part(m, 'minute')].filter(Boolean).join(' ')
}

function median(values) {
  const ordered = [...values].sort((a, b) => a - b)
  const middle = Math.floor(ordered.length / 2)
  return ordered.length % 2 ? ordered[middle] : (ordered[middle - 1] + ordered[middle]) / 2
}

// Interpret local clock labels on a fixed timeline, independent of the viewing device.
function interval(prev, r, history = []) {
  if (!prev) return { r, flag: '' }
  const minutes = (Date.parse(r.at + 'Z') - Date.parse(prev.at + 'Z')) / 60000
  const delta = (Math.round(r.kWh * 1000) - Math.round(prev.kWh * 1000)) / 1000
  const usage = delta >= 0 ? delta : null
  const rate = usage === null ? null : usage * 1440 / minutes
  const usual = history.length >= 3 ? median(history) : null
  let flag = ''
  if (delta < 0) flag = 'drop'
  else if (delta === 0) flag = 'flat'
  else if (usual != null && rate > 2 * usual) flag = 'high'
  else if (usual != null && rate < usual / 2) flag = 'low'
  return { r, prev, minutes, delta, usage, rate, usual, size: history.length, flag }
}

function measure(rows) {
  rows.sort((a,b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0)
  const history = []
  return rows.map((r, i) => {
    const item = interval(rows[i - 1], r, history)
    if (item.rate > 0) {
      history.push(item.rate)
      if (history.length > 7) history.shift()
    }
    return item
  })
}

function choices(select, id, counts) {
  const options = book.meters.map(m => {
    const n = counts?.get(m.id)
    return new Option(m.id + ' · ' + m.name + (n ? ' (' + n + ' flagged)' : ''), m.id)
  })
  select.replaceChildren(...options)
  select.value = id ?? ''
}

function badge(flag) {
  return el('span', 'badge ' + flag, labels[flag])
}

function describe(item) {
  const {flag, size, usual, delta} = item
  if (flag === 'drop') return 'The total fell by ' + format(-delta) + ' kWh. Usage is unknown. Check both readings and whether the meter was reset.'
  if (flag === 'flat') return 'The total did not change. Check for an idle meter or a repeated reading.'
  if (usual == null) return 'This meter has ' + size + ' previous positive interval' + (size === 1 ? '' : 's') + '. High and low flags start after 3.'
  const subject = flag === 'high' ? 'More than twice' : flag === 'low' ? 'Less than half' : 'Within half to twice'
  return subject + ' the usual daily rate of ' + format(usual) + ' kWh/day (median of the previous ' + size + ' positive intervals).'
}

function showDetails(item) {
  const {r, prev, flag, minutes, usage, rate} = item
  const content = byId('details')
  const current = book.meters.find(m => m.id === r.meterId)
  content.replaceChildren(el('p', 'identity', current.name + ' · ' + current.id))
  const stats = el('dl', 'stats')
  for (const [key, value] of [['Used', format(usage) + ' kWh'], ['Daily rate', format(rate) + ' kWh/day'], ['Interval', duration(minutes)]]) {
    stats.append(el('dt', '', key), el('dd', '', value))
  }
  const reason = el('p', 'reason')
  if (flag) reason.append(badge(flag), ' ')
  reason.append(describe(item))
  content.append(stats, reason)
  for (const [key, row] of [['Start', prev], ['End', r]]) {
    const line = el('div', 'endpoint')
    const data = el('div')
    data.append(el('div', 'endpointLabel', key + ' · ' + stamp(row.at)), el('strong', '', format(row.kWh) + ' kWh'))
    if (row.note) data.append(el('div', 'noteText', row.note))
    const edit = el('button', '', 'Edit')
    edit.setAttribute('aria-label', 'Edit ' + key.toLowerCase() + ' reading')
    edit.onclick = () => {
      detail.close()
      showEntry(row)
    }
    line.append(data, edit)
    content.append(line)
  }
  detail.showModal()
}

const compact = new Intl.NumberFormat('en', {notation: 'compact', maximumSignificantDigits: 3})
function chartValue(rate) {
  if (rate == null) return 'Drop'
  if (rate > 0 && rate < .005) return '<0.01'
  if (rate >= 10000) return compact.format(rate)
  return String(Number(rate.toFixed(rate >= 1000 ? 0 : rate >= 100 ? 1 : 2)))
}

function showOverview(items) {
  byId('summary').hidden = items.length < 2
  if (items.length < 2) return
  const recent = items.slice(-Math.min(items.length - 1, 6))
  const latest = recent.at(-1)
  const {r, prev, usage, minutes, flag} = latest
  byId('latestFlag').replaceChildren()
  if (flag) byId('latestFlag').append(badge(flag))
  byId('metric').replaceChildren(usage === null ? 'Unknown' : format(usage))
  if (usage !== null) byId('metric').append(el('span','metricUnit', ' kWh'))
  const sameDay = prev.at.slice(0,10) === r.at.slice(0,10)
  const crossYear = prev.at.slice(0,4) !== r.at.slice(0,4)
  byId('period').textContent = (sameDay ? day(r.at,false) + ', ' + prev.at.slice(11) + ' – ' + r.at.slice(11)
    : day(prev.at, crossYear) + ' – ' + day(r.at, crossYear)) + ' · ' + duration(minutes, true)
  const chart = byId('chart')
  chart.replaceChildren()
  byId('range').textContent = 'Last ' + recent.length + ' interval' + (recent.length === 1 ? '' : 's')
  const max = Math.max(...recent.map(item => item.rate))
  const times = recent.some((item,i) => i && item.r.at.slice(0,10) === recent[i-1].r.at.slice(0,10))
  for (const item of recent) {
    const date = item.r.at
    const button = el('button', 'column ' + item.flag)
    const hint = stamp(item.prev.at) + ' → ' + stamp(date) + ' · ' + (item.rate == null ? 'Meter drop' :
      format(item.rate) + ' kWh/day') + (item.flag && item.rate != null ? ' · ' + labels[item.flag] : '')
    button.title = hint
    button.setAttribute('aria-label', 'Interval details, ' + hint)
    const bar = el('span','bar')
    bar.style.height = (item.rate > 0 ? 100 * item.rate / max : 0) + '%'
    bar.append(el('span','value',chartValue(item.rate)))
    const tick = el('span','tick', day(date, false))
    if (times) tick.append(el('small','',date.slice(11)))
    button.append(bar, tick)
    button.onclick = () => showDetails(item)
    chart.append(button)
  }
  chart.classList.toggle('times', times)
}

function makeRow(item) {
  const {r, prev, minutes, flag, usage, rate} = item
  const tr = el('tr', flag)
  const time = el('td', 'time')
  const date = el('time', '', day(r.at))
  date.dateTime = r.at
  date.append(el('span', '', r.at.slice(11)))
  time.append(date)
  const total = el('td','amount')
  total.append(el('span','compact','Total kWh'), format(r.kWh))
  const elapsed = el('td','elapsed',prev ? duration(minutes, true) : 'Start')
  const used = el('td','used')
  const daily = el('td','rate')
  daily.append(el('span','compact','kWh/day'), format(rate))
  const check = el('td','check')
  if (prev) {
    const info = el('button','usageLink')
    info.append(el('span','compact','Used kWh · ' + duration(minutes,true)),format(usage),icon('next'))
    const hint = 'Since ' + stamp(prev.at) + ' · ' + duration(minutes)
    info.title = hint
    info.setAttribute('aria-label', 'Interval ending ' + stamp(r.at) + ', ' + (usage == null ?
      'unknown usage' : format(usage) + ' kWh') + ', ' + hint + (flag ? ', ' + labels[flag] : ''))
    info.onclick = () => showDetails(item)
    used.append(info)
    if (flag) {
      const note = badge(flag)
      note.title = describe(item)
      check.append(note)
    }
    tr.onclick = event => {
      if (event.target.closest('button') || window.getSelection()?.toString()) return
      info.focus({preventScroll: true})
      info.click()
    }
  } else {
    used.append(el('span','compact','Used kWh'), '—')
    check.append(el('span','compact','Start'))
  }
  const notes = el('td','notes',r.note)
  const actions = el('td','edit')
  const edit = el('button','')
  edit.append(icon('pen'), 'Edit')
  edit.setAttribute('aria-label', 'Edit ' + r.at.replace('T',' '))
  edit.onclick = () => showEntry(r)
  actions.append(edit)
  tr.append(time, total, elapsed, used, daily, check, notes, actions)
  return tr
}

function draw(focusId) {
  const groups = new Map(book.meters.map(m => [m.id, []]))
  for (const r of book.readings) groups.get(r.meterId).push(r)
  const counts = new Map()
  let items = []
  for (const [id, group] of groups) {
    const measured = measure(group)
    counts.set(id, measured.filter(item => item.flag).length)
    if (id === selected) items = measured
  }
  const current = book.meters.find(m => m.id === selected)
  choices(meter, selected, counts)
  meter.disabled = !current
  meter.parentElement.classList.toggle('long', !!current && (current.name.length + current.id.length > 10))
  byId('meterName').textContent = current?.name ?? 'No meters'
  byId('meterID').textContent = current?.id ?? ''
  byId('meterID').hidden = byId('chevron').hidden = !current
  byId('undo').disabled = !previous
  byId('count').textContent = items.length
  byId('flagCount').textContent = counts.get(selected) || 0
  byId('all').setAttribute('aria-pressed', !flagsOnly)
  byId('flags').setAttribute('aria-pressed', flagsOnly)
  showOverview(items)
  const visible = items.reverse().filter(item => !flagsOnly || item.flag)
  const empty = byId('empty')
  empty.hidden = visible.length > 0
  empty.textContent = !items.length ? 'No readings yet. Add a reading to start this log.' :
    'No flagged readings on this meter.'
  byId('entries').closest('table').hidden = !visible.length
  const fragment = document.createDocumentFragment()
  let active
  for (const item of visible) {
    const row = makeRow(item)
    fragment.append(row)
    if (item.r.id === focusId) active = row
  }
  byId('entries').replaceChildren(fragment)
  if (active) {
    active.classList.add('changed')
    active.querySelector('.edit button').focus({preventScroll:true})
    active.scrollIntoView({block:'nearest'})
  }
}

let statusTimer
function announce(message, error = false) {
  clearTimeout(statusTimer)
  statusLine.textContent = message
  statusLine.classList.toggle('error', error)
  if (!error) statusTimer = setTimeout(() => statusLine.textContent = '', 3300)
}

function persist(next, id, message, undo, filter = false, focusId) {
  localStorage.setItem(key, JSON.stringify(next))
  previous = undo
  book = next
  selected = id
  flagsOnly = filter
  draw(focusId)
  announce(message)
}
function change(next, id, message, focusId) {
  persist(next, id, message, {book, selected, flagsOnly}, false, focusId)
}
byId('undo').onclick = () => {
  persist(previous.book, previous.selected, 'Last change undone.', undefined, previous.flagsOnly)
}
meter.onchange = () => {
  selected = meter.value
  flagsOnly = false
  announce('')
  draw()
}
for (const id of ['all','flags']) byId(id).onclick = () => {
  flagsOnly = id === 'flags'
  draw()
}
byId('help').onclick = () => byId('method').showModal()
for (const button of document.querySelectorAll('[data-close]')) button.onclick = () => button.closest('dialog').close()

const filesButton = byId('filesButton')
function toggleFiles(open) {
  filesButton.setAttribute('aria-expanded', open)
}
filesButton.onclick = () => toggleFiles(filesButton.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', event => {
  if (!filesButton.contains(event.target)) toggleFiles(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && filesButton.getAttribute('aria-expanded') === 'true') {
    toggleFiles(false)
    filesButton.focus()
  }
})
document.querySelector('.fileTools').addEventListener('focusout', event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) toggleFiles(false)
})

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
  change({...book, readings}, selected, 'Reading deleted.')
  byId('undo').focus({preventScroll:true})
}

function preview() {
  const box = byId('preview')
  box.replaceChildren()
  const at = byId('at').value
  if (!target.value || at.length !== 16) return
  const rows = book.readings.filter(r => r.meterId === target.value && r.id !== editing?.id)
  if (rows.some(r => r.at === at)) {
    box.append(el('div', 'warning', 'This meter already has a reading at that time.'))
    return
  }
  const kWh = byId('total').valueAsNumber
  const candidate = {at, kWh}
  const items = measure([...rows, candidate])
  const i = items.findIndex(item => item.r === candidate)
  for (const [label, item, other] of [['From', items[i], items[i].prev], ['To', items[i+1], items[i+1]?.r]]) {
    if (!other) continue
    const line = el('div','')
    line.append(el('span','', label + ' ' + stamp(other.at).replace(' · ', ' ') + ' · ' + format(other.kWh) + '\u00a0kWh'))
    if (Number.isFinite(kWh) && byId('total').validity.valid) {
      const result = el('strong', '', (item.delta < 0 ? 'Down ' + format(-item.delta) : format(item.usage)) +
        ' kWh in ' + duration(item.minutes, true))
      if (item.flag) result.append(' ', badge(item.flag))
      line.append(result)
    }
    box.append(line)
  }
}
byId('entry').oninput = event => {
  byId('error').textContent = ''
  if (['at','total'].includes(event.target.id)) preview()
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
    meters = [...meters, {id: meterId, name}]
  }
  const at = byId('at').value
  if (at.length !== 16) {
    error.textContent = 'Use a four-digit year and a time to the minute.'
    return
  }
  if (book.readings.some(r => r.id !== editing?.id && r.meterId === meterId && r.at === at)) {
    error.textContent = 'This meter has a reading at that time.'
    return
  }
  let sequence = book.readings.length + 1
  while (book.readings.some(r => r.id === 'r-' + sequence)) sequence++
  const id = editing?.id ?? 'r-' + sequence
  const row = {...editing, id, meterId, at, kWh: byId('total').valueAsNumber, note: byId('note').value}
  const readings = editing ? book.readings.map(r => r.id === id ? row : r) : [...book.readings, row]
  editor.close()
  change({...book, meters, readings}, meterId, 'Reading saved.', id)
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
    announce('Could not open this meter log. Check the JSON file.', true)
  }
}
replace.onclose = () => {
  if (replace.returnValue === 'replace') change(incoming, incoming.meters[0]?.id, 'Log opened.')
}
draw()
