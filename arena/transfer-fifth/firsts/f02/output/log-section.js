// Work in the meter's wall-clock minutes, independent of the browser's time zone.
function interval(start, end) {
  if (!start) return { end }
  const minutes = (Date.parse(end.at + 'Z') - Date.parse(start.at + 'Z')) / 60000
  const used = (Math.round(end.kWh * 1000) - Math.round(start.kWh * 1000)) / 1000
  const rate = used >= 0 ? used * 1440 / minutes : null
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
function dailyValue(n) { return n > 0 && n < .0005 ? '<0.001' : n.toFixed(3) }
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
      if (peak) track.style.setProperty('--marker', body.dataset.marker)
      const value = span(line, 'rate', dailyValue(rate))
      span(value, 'phoneUnit', ' kWh/day')
      if (issue) span(line, 'issue', issueText(interval))
      if (used === 0) span(line, 'reason', 'No change')
    }
  } else {
    span(consumption, 'first', 'First')
    span(daily, 'reason', 'Starting total')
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
  body.dataset.marker = typical ? typical / peak * 100 + '%' : '-20px'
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


