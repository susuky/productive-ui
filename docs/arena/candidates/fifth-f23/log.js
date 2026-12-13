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

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const dateLabel = at => Number(at.slice(8, 10)) + ' ' + monthNames[Number(at.slice(5, 7)) - 1]
const fullDate = at => dateLabel(at) + ' ' + at.slice(0, 4)
const timestamp = at => fullDate(at) + ', ' + at.slice(11)
const meterUnit = total => Math.round(total * 1000)
const difference = (first, last) => (meterUnit(last) - meterUnit(first)) / 1000
const format = value => value.toFixed(3)
const dailyFormat = new Intl.NumberFormat('en', { useGrouping: false, minimumFractionDigits: 3, maximumFractionDigits: 3 })
const rateLabel = rate => rate > 0 && rate < .001 ? '<0.001' : dailyFormat.format(rate)
const chartLabel = rate => {
  if (rate == null) return 'Drop'
  if (rate > 0 && rate < .01) return '<0.01'
  if (rate >= 1000) return Number((rate / 1000).toFixed(1)) + 'k'
  return String(Number(rate.toFixed(rate < 100 ? 2 : 0)))
}
function duration(minutes) {
  const d = Math.floor(minutes / 1440)
  const h = Math.floor(minutes % 1440 / 60)
  const m = minutes % 60
  if (d && !h && !m) return d + (d === 1 ? ' day' : ' days')
  return [d && d + 'd', h && h + 'h', m && m + 'm'].filter(Boolean).join(' ')
}
function element(tag, name, text) {
  const node = document.createElement(tag)
  if (name) node.className = name
  if (text != null) node.textContent = text
  return node
}
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const use = document.createElementNS(ns, 'use')
  use.setAttribute('href', '#i-' + name)
  svg.setAttribute('aria-hidden', 'true')
  svg.append(use)
  return svg
}

// Readings are property-clock minutes. Treat them as a uniform timeline
// independent of the device time zone and daylight-saving rules.
function historyFor(readings) {
  const rows = readings.sort((a,b) => a.at.localeCompare(b.at)).map((reading, i, sorted) => {
    const before = sorted[i - 1]
    if (!before) return { reading }
    const minutes = (Date.parse(reading.at + 'Z') - Date.parse(before.at + 'Z')) / 60000
    const wattHours = meterUnit(reading.kWh) - meterUnit(before.kWh)
    const used = wattHours / 1000
    const rate = used >= 0 ? wattHours * 1440 / (minutes * 1000) : null
    return { reading, before, minutes, used, rate }
  })
  const positive = rows.map(r => r.rate).filter(value => value > 0).sort((a, b) => a - b)
  const mid = Math.floor(positive.length / 2)
  const median = positive.length < 3 ? null :
    positive.length % 2 ? positive[mid] : (positive[mid - 1] + positive[mid]) / 2
  let count = 0
  for (const item of rows) {
    if (!item.before) continue
    if (item.used < 0) item.flag = 'Drop'
    else if (item.used === 0) item.flag = 'Flat'
    else if (median != null && item.rate >= 2 * median) item.flag = 'High'
    else if (median != null && item.rate <= median / 2) item.flag = 'Low'
    item.review = !!item.flag && item.flag !== 'Flat'
    if (item.review) count++
  }
  return { rows, median, count }
}

const chart = byId('chart')
const compact = matchMedia('(max-width: 760px)')
let historyView, activeIndex, reviewing = false, firstVisible
function capacity() {
  return compact.matches ? 6 : 10
}
function draw(focusId) {
  choices(meter, selected)
  const current = book.meters.find(m => m.id === selected)
  byId('meterName').textContent = current?.name || 'No meters'
  byId('meterId').textContent = current?.id || ''
  byId('meterId').hidden = !current
  meter.disabled = !current
  meter.parentElement.title = current ? current.id + ' · ' + current.name : ''
  byId('undo').disabled = !previous

  const grouped = new Map(book.meters.map(m => [m.id, []]))
  for (const reading of book.readings) grouped.get(reading.meterId).push(reading)
  historyView = historyFor(grouped.get(selected) || [])
  for (const option of meter.options) {
    const count = option.value === selected ? historyView.count : historyFor(grouped.get(option.value)).count
    if (count) option.textContent += ' (' + count + ' to review)'
  }

  const { rows, count } = historyView
  byId('all').querySelector('span').textContent = rows.length
  byId('review').querySelector('span').textContent = count
  byId('review').classList.toggle('flagged', count > 0)
  byId('usage').hidden = rows.length < 2
  const position = rows.findIndex(r => r.reading.id === focusId)
  activeIndex = position === -1 ? rows.length - 1 : Math.max(1, position)
  reviewing = false
  renderTable()
  if (rows.length >= 2) showWindow(activeIndex)
}
function showWindow(index) {
  const size = capacity()
  firstVisible = Math.max(1, Math.min(index - Math.floor(size / 2), historyView.rows.length - size))
  selectInterval(index)
}
function selectInterval(index, focus) {
  const { rows } = historyView
  activeIndex = index
  if (index < firstVisible) firstVisible = index
  if (index >= firstVisible + capacity()) firstVisible = index - capacity() + 1
  const item = rows[index]
  const { reading, before, minutes, used, rate, flag } = item
  const last = index === rows.length - 1
  byId('period').textContent = last ? 'Latest interval' : 'Selected interval'
  byId('latest').hidden = last
  const value = byId('amount')
  value.replaceChildren(element('strong', '', format(used)), element('span', '', 'kWh'))
  value.title = format(reading.kWh) + ' − ' + format(before.kWh) + ' kWh'
  value.classList.toggle('negative', used < 0)
  const span = byId('timespan')
  span.textContent = duration(minutes)
  if (flag) span.append(element('b', 'tag ' + flag, flag))
  for (const [id, r] of [['start', before], ['end', reading]]) {
    const button = byId(id)
    const action = 'Edit ' + (id === 'start' ? 'start' : 'end') + ' reading, ' + timestamp(r.at) + ', ' + format(r.kWh) + ' kWh'
    button.title = action
    button.setAttribute('aria-label', action)
    const time = element('time', '', timestamp(r.at))
    time.dateTime = r.at
    button.replaceChildren(time, icon('edit'))
    button.onclick = () => showEntry(r)
  }
  for (const row of byId('entries').rows) {
    row.classList.toggle('selected', Number(row.dataset.index) === index)
  }
  renderChart()
  if (focus) chart.querySelector('[aria-pressed="true"]').focus({ preventScroll: true })
}
byId('latest').onclick = () => showWindow(historyView.rows.length - 1)
byId('earlier').onclick = () => {
  firstVisible = Math.max(1, firstVisible - capacity())
  selectInterval(firstVisible)
}
byId('later').onclick = () => {
  const next = firstVisible + capacity()
  firstVisible = Math.min(next, historyView.rows.length - capacity())
  selectInterval(Math.min(historyView.rows.length - 1, next + capacity() - 1))
}
compact.onchange = () => {
  if (historyView.rows.length > 1) showWindow(activeIndex)
  closeFiles()
}
function renderChart() {
  const { rows, median } = historyView
  const visible = rows.slice(firstVisible, firstVisible + capacity())
  byId('pages').hidden = rows.length - 1 <= capacity()
  byId('earlier').disabled = firstVisible <= 1
  byId('later').disabled = firstVisible + capacity() >= rows.length
  byId('median').hidden = median == null
  byId('median').textContent = median == null ? '' : 'Median ' + chartLabel(median)
  byId('median').title = median == null ? '' : rateLabel(median) + ' kWh/day'
  const maxValue = Math.max(...visible.map(r => r.rate), median) || 1
  chart.replaceChildren()
  if (median != null) {
    const guide = element('div', 'guide')
    guide.style.bottom = median / maxValue * 100 + '%'
    chart.append(guide)
  }
  visible.forEach(({ before, reading, used, minutes, rate, flag }, i) => {
    const index = firstVisible + i
    const button = element('button', 'bar ' + (flag || ''))
    const current = index === activeIndex
    button.tabIndex = current ? 0 : -1
    button.setAttribute('aria-pressed', String(current))
    const label = timestamp(before.at) + ' to ' + timestamp(reading.at) + ' · ' +
      format(used) + ' kWh in ' + duration(minutes) +
      (rate == null ? '' : ' · ' + rateLabel(rate) + ' kWh/day') + (flag ? ' · ' + flag : '')
    button.setAttribute('aria-label', label)
    button.title = label
    const fill = element('span', 'fill')
    fill.style.height = (rate || 0) / maxValue * 100 + '%'
    const marker = flag === 'High' ? '↑ ' : flag === 'Low' ? '↓ ' : ''
    fill.append(element('span', 'reading', marker + chartLabel(rate)))
    const date = element('span', 'tick', dateLabel(reading.at))
    if (visible.some(x => x.reading !== reading && x.reading.at.slice(0,10) === reading.at.slice(0,10))) {
      date.append(element('small', '', reading.at.slice(11)))
    }
    button.append(fill, date)
    button.onclick = () => selectInterval(index, true)
    button.onkeydown = event => {
      const step = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 1, End: rows.length - 1 }[event.key]
      if (step == null) return
      event.preventDefault()
      selectInterval(Math.max(1, Math.min(rows.length - 1, step)), true)
    }
    chart.append(button)
  })
}
byId('about').onclick = () => byId('explain').showModal()
byId('all').onclick = () => { reviewing = false; renderTable() }
byId('review').onclick = () => {
  reviewing = true
  renderTable()
  const { rows } = historyView
  if (historyView.count && !rows[activeIndex].review) showWindow(rows.findLastIndex(r => r.review))
}
function renderTable() {
  const { rows } = historyView
  byId('all').setAttribute('aria-pressed', String(!reviewing))
  byId('review').setAttribute('aria-pressed', String(reviewing))
  const body = byId('entries')
  body.replaceChildren()
  const fragment = document.createDocumentFragment()
  for (let index = rows.length - 1; index >= 0; index--) {
    const { reading, before, used, minutes, flag, review, rate } = rows[index]
    if (reviewing && !review) continue
    const tr = element('tr', index === activeIndex && before ? 'selected' : '')
    tr.dataset.index = index
    const time = element('time', '', fullDate(reading.at))
    time.dateTime = reading.at
    time.append(element('span', '', reading.at.slice(11)))
    const date = element('td', 'date')
    date.append(time)
    const total = element('td', 'numeric total', format(reading.kWh))
    total.prepend(element('span', 'unit', 'Total '))
    total.append(element('span', 'unit', ' kWh'))
    const amount = element('td', 'numeric used')
    const gap = element('td', 'gap')
    const daily = element('td', 'numeric daily')
    const badge = element('td', 'badge')
    if (before) {
      const link = element('button', 'interval' + (used < 0 ? ' negative' : ''), format(used))
      link.append(element('span', 'unit', ' kWh'))
      const range = 'Show interval ' + timestamp(before.at) + ' to ' + timestamp(reading.at) +
        ', ' + format(used) + ' kWh'
      link.setAttribute('aria-label', range)
      link.title = range
      link.onclick = () => {
        showWindow(index)
        byId('usage').scrollIntoView({block: 'nearest'})
        chart.querySelector('[aria-pressed="true"]').focus({preventScroll: true})
      }
      amount.append(link)
      gap.append(element('span', 'unit', 'in '), duration(minutes))
      daily.textContent = rate == null ? '—' : rateLabel(rate)
      if (rate != null) daily.append(element('span', 'unit', '/day'))
      if (flag) {
        const tag = element('span', 'tag ' + flag, flag)
        tag.title = flag === 'Drop' ? 'Total decreased. Check both readings.' :
          flag === 'Flat' ? 'No change in the meter total' :
          rateLabel(rate) + ' kWh/day vs median ' + rateLabel(historyView.median) + ' kWh/day'
        badge.append(tag)
      }
    } else {
      amount.append(element('span', 'first', 'First reading'))
      gap.textContent = daily.textContent = '—'
    }
    const note = element('td', 'notes', reading.note)
    const editCell = element('td', 'editCell')
    const button = element('button', 'edit')
    button.append(icon('edit'), element('span', '', 'Edit'))
    button.setAttribute('aria-label', 'Edit ' + reading.at.replace('T', ' '))
    button.onclick = () => showEntry(reading)
    editCell.append(button)
    tr.append(date, total, amount, gap, daily, badge, note, editCell)
    fragment.append(tr)
  }
  body.append(fragment)
  byId('empty').hidden = body.rows.length > 0
  byId('empty').textContent = reviewing ? 'No unusual intervals to review.' :
    selected ? 'No readings yet. Add a reading to start tracking this meter.' :
      'Add a reading to create your first meter.'
  body.parentElement.hidden = !body.rows.length
}

function closeFiles() { byId('fileButton').setAttribute('aria-expanded', 'false') }
byId('fileButton').onclick = event => {
  const button = event.currentTarget
  button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') === 'false'))
}
document.addEventListener('click', event => {
  if (!byId('fileButton').contains(event.target)) closeFiles()
})
byId('files').onfocusout = event => {
  if (!byId('files').contains(event.relatedTarget)) closeFiles()
}
byId('files').onkeydown = event => {
  if (event.key === 'Escape') {
    closeFiles()
    byId('fileButton').focus()
  }
}
function persist(next, id, message, focusId) {
  const oldRow = document.activeElement.closest('#entries tr')
  const position = oldRow?.sectionRowIndex
  localStorage.setItem(key, JSON.stringify(next))
  book = next
  selected = id
  draw(focusId)
  statusLine.textContent = message
  if (oldRow) {
    const rows = byId('entries').rows
    const index = historyView.rows.findIndex(r => r.reading.id === focusId)
    const row = rows[index < 0 ? Math.min(position, rows.length - 1) : rows.length - index - 1]
    const restore = row?.querySelector('.edit') ?? byId('add')
    restore.focus()
  }
}
function change(next, id, message, focusId) {
  previous = { book, selected }
  persist(next, id, message, focusId)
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

let editorReadings = []
function previewChange() {
  const at = byId('at').value
  const total = byId('total')
  const preview = byId('preview')
  preview.replaceChildren()
  if (!at) return
  const later = editorReadings.findIndex(r => r.at >= at)
  const after = editorReadings[later]
  const before = editorReadings[later < 0 ? editorReadings.length - 1 : later - 1]
  if (after?.at === at) {
    preview.append(element('div', 'negative', 'This meter has a reading at that time.'))
    return
  }
  if (!before) preview.append(element('div', '', 'First reading on this meter'))
  for (const neighbor of [before, after]) {
    if (!neighbor) continue
    const line = element('div', 'change')
    const label = element('span', '', (neighbor === before ? 'From ' : 'To ') +
      timestamp(neighbor.at) + ' · ' + format(neighbor.kWh))
    line.append(label)
    if (total.value && total.validity.valid) {
      const value = total.valueAsNumber
      const delta = neighbor === before ? difference(neighbor.kWh, value) : difference(value, neighbor.kWh)
      line.append(element('b', delta < 0 ? 'negative' : '', (delta < 0 ? 'Drop ' : '') + format(delta) + ' kWh'))
    }
    preview.append(line)
  }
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
}
byId('add').onclick = () => showEntry()
byId('cancel').onclick = () => editor.close()
target.onchange = () => {
  editorReadings = book.readings.filter(r => r.meterId === target.value && r.id !== editing?.id).sort((a,b) => a.at.localeCompare(b.at))
  previewChange()
  byId('newMeter').hidden = !!target.value
  byId('newId').required = byId('newName').required = !target.value
}
byId('remove').onclick = () => {
  const readings = book.readings.filter(r => r.id !== editing.id)
  editor.close()
  change({ ...book, readings }, selected, 'Reading deleted.')
}
byId('entry').oninput = event => {
  byId('error').textContent = ''
  if (event.target === byId('total') || event.target === byId('at')) previewChange()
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
  const kWh = byId('total').valueAsNumber
  if (at.length !== 16 || Number(kWh.toFixed(3)) !== kWh) {
    error.textContent = 'Use a time to the minute and up to three decimal places.'
    return
  }
  const row = { ...editing, id, meterId, at, kWh, note: byId('note').value }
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

