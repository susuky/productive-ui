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
let previous, editing, incoming, active
let filtered = false
let series, typical, shown
const rows = new Map()
const day = 1440
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const amount = n => n.toFixed(3)
const daily = n => n > 0 && n < .001 ? '<0.001' : amount(n)
const clock = r => r.at.slice(11)
const date = (r, full=true) => months[Number(r.at.slice(5,7))-1] + ' ' + Number(r.at.slice(8,10)) + (full ? ', '+r.at.slice(0,4) : '')
const timestamp = r => r.at.replace('T',' ')
const stamp = r => date(r)+' · '+clock(r)
const minutes = r => Date.parse(r.at+'Z') / 60000 // Treat readings as local clock labels, independent of browser time zone.
const signed = n => n < 0 ? '−'+amount(-n) : amount(n)
function duration(n) {
  if (n % day === 0) return n/day + (n === day ? ' day' : ' days')
  return [n>=day ? Math.floor(n/day)+'d' : '', n%day>=60 ? Math.floor(n%day/60)+'h' : '', n%60 ? (n%60)+'m' : ''].filter(Boolean).join(' ')
}
function element(tag, cls, text) {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (text != null) el.textContent = text
  return el
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI,'use')
  use.setAttribute('href','#'+name+'Icon')
  svg.setAttribute('aria-hidden','true')
  svg.append(use)
  return svg
}
function choices(select, id) {
  select.replaceChildren(...book.meters.map(m => new Option(m.id + ' · ' + m.name, m.id)))
  select.value = id ?? ''
}

function interval(start, end) {
  if (!start) return {end}
  const span = minutes(end) - minutes(start)
  // Round individual registers to Wh before subtracting, including across decimal boundaries.
  const used = (Math.round(end.kWh*1000) - Math.round(start.kWh*1000))/1000
  return { start, end, span, used, rate: used < 0 ? null : used * day / span }
}
function measure(readings) {
  const ordered = readings.sort((a,b) => a.at.localeCompare(b.at))
  const intervals = ordered.map((r,i) => interval(ordered[i-1],r))
  const rates = intervals.map(i=>i.rate).filter(n=>n>0).sort((a,b)=>a-b)
  const mid = Math.floor(rates.length / 2)
  const median = rates.length < 3 ? null : rates.length % 2 ? rates[mid] : (rates[mid-1]+rates[mid])/2
  for (const i of intervals) {
    if (i.used < 0) i.flag = 'Drop'
    else if (i.used === 0) i.flag = 'Flat'
    else if (median && i.rate >= 2*median) i.flag = 'High'
    else if (median && i.rate <= median/2) i.flag = 'Low'
  }
  return { intervals, median }
}
function flagged(i) { return !!i.flag && i.flag !== 'Flat' }
function badge(i) {
  const label = element('span','flag '+i.flag.toLowerCase(),i.flag)
  if (flagged(i)) label.prepend(icon('alert'))
  return label
}
function endpoint(r, label) {
  const b = element('button','endpoint')
  const name = 'Edit '+label+' reading, '+stamp(r)+' '+amount(r.kWh)+' kWh'
  b.append(element('span','sr','Edit '+label+' reading '))
  b.title = name
  b.append(element('span','when',stamp(r)),element('span','register',amount(r.kWh)),element('span','sr',' kWh'),icon('edit'))
  b.onclick = () => showEntry(r)
  return b
}
function showDetail(i) {
  const detail = byId('detail')
  const label = element('div','detailLabel',i.start
    ? (i.used < 0 ? 'Meter change in ' : 'Used in ')+duration(i.span)
    : 'First reading')
  if (i.rate != null && i.span !== day) label.append(element('span',null,'· '+daily(i.rate)+' kWh/day'))
  if (i.flag) label.append(badge(i))
  const value = element('div','value',i.start ? signed(i.used) : amount(i.end.kWh))
  value.append(element('span',null,' kWh'))
  detail.replaceChildren(label,value)
  if (i.start) detail.append(endpoint(i.start,'start'))
  detail.append(endpoint(i.end,'end'))
  if (!i.start) detail.append(element('p','hint','The next reading will show your usage.'))
}
function describe(i) {
  const info = stamp(i.start)+' to '+stamp(i.end)+', '+signed(i.used)+' kWh over '+duration(i.span)
  return info + (i.rate == null ? ', meter drop' : ', '+daily(i.rate)+' kWh/day'+(i.flag?', '+i.flag:''))
}
// A window of up to seven consecutive intervals follows the selected table reading.
function plot(i) {
  const position = series.indexOf(i)
  const last = Math.min(series.length, Math.max(8, position+4))
  shown = series.slice(Math.max(1,last-7),last)
  const bars = byId('bars')
  bars.replaceChildren()
  const max = Math.max(typical || 0, ...shown.map(item=>item.rate||0)) || 1
  byId('reference').hidden = typical == null
  byId('reference').style.bottom = (100 * typical / max)+'%'
  byId('median').hidden = typical == null
  byId('median').textContent = typical == null ? '' : 'Median '+daily(typical)
  for (const point of shown) {
    const bar = element('button','bar '+(point.flag||'').toLowerCase())
    if (point.rate > 0 && point.rate === max && !bars.querySelector('.peak')) bar.classList.add('peak')
    bar.title = describe(point)
    const column = element('span','column')
    const mark = element('span','mark')
    mark.style.height = (100*(point.rate || 0)/max)+'%'
    const caption = element('span','caption',point.rate === null ? 'Drop' : daily(point.rate))
    if (caption.textContent.length > (shown.length > 4 ? 7 : 12)) caption.hidden = true
    mark.append(caption)
    column.append(mark)
    const label = element('span','date')
    const sameDate = shown.some(other=>other!==point && other.end.at.slice(0,10)===point.end.at.slice(0,10))
    if (sameDate) {
      label.textContent = clock(point.end)
    } else {
      const [month,num] = date(point.end,false).split(' ')
      label.append(element('span','month',month+' '),element('span',null,num))
    }
    bar.append(column,label,element('span','sr',', '+describe(point)))
    bar.onclick = () => {
      if (filtered && !flagged(point)) {
        filtered = false
        renderRows()
      }
      activate(point)
    }
    bars.append(bar)
  }
}
function activate(i, fromRow=false) {
  const old = rows.get(active)
  old?.classList.remove('active')
  old?.querySelector('.inspect')?.removeAttribute('aria-current')
  active = i.end.id
  const current = rows.get(active)
  current?.classList.add('active')
  current?.querySelector('.inspect')?.setAttribute('aria-current','true')
  showDetail(i)
  if (!shown?.includes(i)) plot(i)
  const buttons = [...byId('bars').children]
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(shown[n] === i)))
  if (fromRow) {
    const selectedButton = buttons[shown.indexOf(i)]
    selectedButton?.focus({preventScroll:true})
    byId('usage').scrollIntoView({block:'nearest'})
  }
}
function renderRows() {
  const entries = byId('entries')
  const flags = series.filter(flagged)
  const filter = byId('unusual')
  if (!flags.length) filtered = false
  filter.hidden = !flags.length
  filter.setAttribute('aria-pressed',String(filtered))
  filter.querySelector('span').textContent = filtered ? 'Show all' : flags.length+' unusual'
  byId('count').textContent = filtered ? flags.length+' of '+series.length : series.length
  entries.replaceChildren()
  rows.clear()
  for (const i of (filtered ? flags : series).slice().reverse()) {
    const r = i.end
    const tr = entries.insertRow()
    rows.set(r.id,tr)
    const time = tr.insertCell()
    const when = element('time',null,date(r))
    when.dateTime = r.at
    when.append(element('span','time',clock(r)))
    time.append(when)
    const total = tr.insertCell()
    total.className = 'amount'
    total.textContent = amount(r.kWh)
    const used = tr.insertCell()
    used.className = 'used'
    const rate = tr.insertCell()
    rate.className = 'daily'
    if (i.start) {
      const inspect = element('button','inspect')
      inspect.append(element('b',null,signed(i.used)),element('span','span',duration(i.span)))
      inspect.prepend(element('span','sr','View interval, '))
      inspect.append(element('span','sr',', '+stamp(i.start)+' to '+stamp(i.end)))
      inspect.title = describe(i)
      inspect.onclick = () => activate(i,true)
      used.append(inspect)
      if (i.flag) used.append(badge(i))
      rate.textContent = i.rate == null ? '—' : daily(i.rate)
      if (i.span !== day && i.rate != null) total.append(element('span','compactRate',daily(i.rate)+'/day'))
    } else {
      used.append(element('span','first','First'))
      rate.textContent = '—'
    }
    const note = tr.insertCell()
    note.className = 'notes'
    note.textContent = r.note
    const edit = element('button','edit')
    edit.setAttribute('aria-label','Edit '+timestamp(r))
    edit.append(icon('edit'),element('span',null,'Edit'))
    edit.onclick = () => showEntry(r)
    tr.insertCell().append(edit)
  }
  byId('empty').hidden = !!series.length
  byId('empty').textContent = book.meters.length ? 'No readings yet. Add a reading to start this meter.' : 'Add a reading to set up your first meter.'
  byId('entries').closest('table').hidden = !series.length
}
function draw() {
  choices(meter, selected)
  const m = book.meters.find(m=>m.id===selected)
  meter.disabled = !m
  byId('meterName').replaceChildren(document.createTextNode(m?.name ?? 'No meters'))
  if (m) byId('meterName').append(element('span','meterId',m.id))
  byId('undo').disabled = !previous
  const {intervals, median} = measure(book.readings.filter(r => r.meterId === selected))
  series = intervals
  typical = median
  shown = null
  renderRows()
  byId('usage').hidden = !series.length
  byId('chart').hidden = series.length < 2
  const i = series.find(point=>point.end.id===active) || series.at(-1)
  if (i) activate(i)
}

function persist(next, view, message, undo, returnTo) {
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    const warning = editor.open ? byId('error') : statusLine
    warning.textContent = 'Could not save. Check browser storage and try again.'
    warning.scrollIntoView({block:'nearest'})
    return
  }
  if (editor.open) editor.close()
  previous = undo
  book = next
  selected = view.selected
  active = view.active
  filtered = !!view.filtered
  draw()
  statusLine.textContent = message
  const focus = returnTo === 'chart' ? byId('detail').querySelector('button:last-of-type') :
    returnTo === 'row' ? rows.get(active)?.querySelector('.edit') : null
  const nextControl = focus || (meter.disabled ? byId('add') : meter)
  nextControl.focus({preventScroll:true})
  const region = returnTo === 'chart' && focus ? byId('usage') : nextControl
  region.scrollIntoView({block:'nearest'})
}
function change(next, id, message, focusId, returnTo) {
  const undo = { book, selected, active: returnTo === 'row' ? editing.id : active, filtered, returnTo }
  persist(next,{selected:id,active:focusId},message,undo,returnTo)
}
byId('undo').onclick = () => {
  persist(previous.book,previous,'Last change undone.',undefined,previous.returnTo)
}
meter.onchange = () => {
  selected = meter.value
  filtered = false
  active = undefined
  statusLine.textContent = ''
  draw()
}
byId('help').onclick = () => byId('about').showModal()
byId('unusual').onclick = () => {
  filtered = !filtered
  renderRows()
  const match = series.find(i=>i.end.id===active && (!filtered || flagged(i))) || series.findLast(flagged)
  activate(match)
}
const files = byId('files')
function fileMenu(open) {
  byId('fileMenu').hidden = !open
  files.setAttribute('aria-expanded',String(open))
}
files.onclick = () => fileMenu(byId('fileMenu').hidden)
document.addEventListener('click',event=>{
  if (!files.contains(event.target)) fileMenu(false)
})
document.addEventListener('focusin',event=>{
  if (!event.target.closest('.files')) fileMenu(false)
})
document.addEventListener('keydown',event=>{
  if (event.key === 'Escape' && !byId('fileMenu').hidden) {
    fileMenu(false)
    files.focus()
  }
})
let returnTo
const total = byId('total')
const readAt = byId('at')
function showEntry(row) {
  editing = row
  returnTo = document.activeElement.closest('#entries') ? 'row' : 'chart'
  byId('title').textContent = row ? 'Edit reading' : 'Add reading'
  byId('remove').hidden = !row
  byId('error').textContent = ''
  choices(target, selected)
  target.add(new Option('New meter…', ''))
  byId('newName').value = byId('newId').value = ''
  const now = new Date()
  readAt.value = row?.at ?? new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  total.value = row ? amount(row.kWh) : ''
  byId('note').value = row?.note ?? ''
  target.onchange()
  editor.showModal()
  editor.scrollTop = 0
  const field = target.value ? total : byId('newId')
  field.focus({preventScroll:true})
  field.select()
  field.scrollIntoView({block:'nearest'})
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
  const index = series.findIndex(i=>i.end.id===editing.id)
  const adjacent = series[index+1] || series[index-1]
  change({...book, readings},selected,'Reading deleted.',adjacent?.end.id,returnTo)
}
function preview() {
  byId('readBack').textContent = readAt.value.replace('T', ' ')
  const container = byId('preview')
  container.replaceChildren()
  if (!readAt.validity.valid || !target.value) return
  const draft = { at: readAt.value, kWh: total.valueAsNumber }
  const rest = book.readings.filter(r=>r.meterId===target.value && r.id!==editing?.id).sort((a,b)=>a.at.localeCompare(b.at))
  if (rest.some(r=>r.at===draft.at)) {
    container.textContent = 'This meter has a reading at that time.'
    return
  }
  const before = rest.findLast(r=>r.at<draft.at)
  const after = rest.find(r=>r.at>draft.at)
  if (before) line(before,true)
  if (after) line(after,false)
  function line(neighbor, earlier) {
    const row = element('div','impact')
    const name = (earlier ? 'From ' : 'To ')+date(neighbor,neighbor.at.slice(0,4)!==draft.at.slice(0,4))+' · '+clock(neighbor)
    const info = element('span',null,name)
    info.append(element('small',null,amount(neighbor.kWh)+' kWh'))
    row.append(info)
    if (total.validity.valid) {
      const i = earlier ? interval(neighbor,draft) : interval(draft,neighbor)
      const result = element('b',i.used<0?'warning':'',signed(i.used)+' kWh')
      result.append(element('small',null,(i.used<0?'Drop · ':i.used===0?'Flat · ':'')+duration(i.span)))
      row.append(result)
    }
    container.append(row)
  }
}
byId('entry').oninput = e => {
  byId('error').textContent = ''
  if (e.target===total || e.target===readAt) preview()
}
byId('entry').onsubmit = event => {
  event.preventDefault()
  const error = byId('error')
  const meterId = target.value || byId('newId').value.trim()
  let meters = book.meters
  if (!target.value) {
    const name = byId('newName').value.trim()
    if (!name || !meterId) return fail('Enter a meter ID and name.')
    if (meters.some(m => m.id === meterId)) return fail('That meter ID is in use.')
    meters = [...meters, { id: meterId, name }]
  }
  const at = readAt.value
  if (at.length !== 16) return fail('Use a four-digit year and a time to the minute.')
  if (book.readings.some(r => r.id !== editing?.id && r.meterId === meterId && r.at === at)) {
    return fail('This meter has a reading at that time.')
  }
  let sequence = book.readings.length + 1
  while (book.readings.some(r => r.id === 'r-' + sequence)) sequence++
  const id = editing?.id ?? 'r-' + sequence
  const row = { ...editing, id, meterId, at, kWh: total.valueAsNumber, note: byId('note').value }
  const readings = editing ? book.readings.map(r => r.id === id ? row : r) : [...book.readings, row]
  change({ ...book, meters, readings },meterId,'Reading saved.',id,returnTo)
  function fail(message) {
    error.textContent = message
    error.scrollIntoView({block:'nearest'})
  }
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
