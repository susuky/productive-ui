const shortMonth = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const day = at => Number(at.slice(8, 10)) + ' ' + shortMonth[Number(at.slice(5, 7)) - 1]
const date = at => day(at) + ' ' + at.slice(0, 4)
const stamp = r => date(r.at) + ', ' + r.at.slice(11)
const total = n => n.toFixed(3)
const perDay = n => n > 0 && n < .0005 ? '<0.001' : total(n)
const phone = matchMedia('(max-width: 630px)')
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
  byId('range').textContent = (sameYear ? day : date)(last.start.at) + ' → ' +
    date(last.end.at) + ' · ' + duration(last.minutes)
  const shown = intervals.slice(Math.max(1, intervals.length - (phone.matches ? 6 : 12)))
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
      const n = i.rate >= 100 ? Math.round(i.rate) : i.rate < 0.1 && i.rate > 0 ? '<0.1' : +i.rate.toFixed(1)
      column.append(element('span', 'bar-label', String(n)))
    }
    button.append(column)
    button.onclick = () => showInterval(i)
    bars.append(button)
  }
  if (median) {
    const marker = element('div', 'marker')
    marker.style.bottom = (100 * median / max) + '%'
    bars.append(marker)
  }
  byId('from').textContent = shown.length === 1 ? '' : day(shown[0].end.at)
  byId('to').textContent = day(last.end.at)
  byId('median').textContent = median ? 'Median ' + perDay(median) : ''
  byId('chartScope').textContent = 'Each bar shows one interval, dated by its end. The chart shows ' +
    shown.length + ' of ' + (intervals.length - 1) + ' intervals, oldest to newest. Select a bar for exact values.'
}
phone.addEventListener('change', drawOverview)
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
  if (i.kind !== 'normal') result.append(badge(i))
  const equation = total(i.end.kWh) + ' − ' + total(i.start.kWh) + ' = ' + total(i.used) + ' kWh'
  result.append(element('p', '', equation))
  if (i.kind === 'drop') {
    result.append(element('p', 'drop', 'The total fell over ' + duration(i.minutes) +
      '. Check both readings for an error or a meter reset. Usage is unknown.'))
  } else {
    result.append(element('p', '', duration(i.minutes) + ' · ' + perDay(i.rate) + ' kWh/day'))
    if (flagged(i)) {
      const factor = i.kind === 'high' ? (i.rate / median).toFixed(1) + '×' : Math.round(i.rate / median * 100) + '% of'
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
      const amount = element('strong', '', (i.kind === 'drop' ? '−' : '') + total(Math.abs(i.used)))
      button.append(amount, icon('right'))
      button.onclick = () => showInterval(i)
      usage.append(button)
      const length = element('span', 'length', duration(i.minutes))
      if (i.rate !== null) length.append(element('span', 'mobile-rate', ' · ' + perDay(i.rate) + '/day'))
      usage.append(length)
      daily.textContent = i.rate === null ? '—' : perDay(i.rate)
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
  document.querySelector('table').hidden = !intervals.length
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
    line.append(element('span', 'muted', label + ' · ' + stamp(r) + ' · ' + total(r.kWh) + ' kWh'))
    if (value.validity.valid) {
      const i = r === before ? interval(before, draft) : interval(draft, after)
      const used = i.used < 0 ? 'Total falls by ' + total(-i.used) : total(i.used) + ' kWh used'
      line.append(element('strong', i.kind, used + (i.used < 0 ? ' kWh' : '') + ' in ' + duration(i.minutes)))
    }
    box.append(line)
  }
}
