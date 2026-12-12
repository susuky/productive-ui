import { illustration } from './plates.js'

const key = 'fieldbook-fossils-v1'
const trayKey = key + '-tray'
const existing = localStorage.getItem(key)
const catalog = existing ? JSON.parse(existing) : await (await fetch('specimens.json')).json()
const { specimens, history } = catalog
const records = new Map(specimens.map(record => [record.id, record]))
const picks = new Set(JSON.parse(localStorage.getItem(trayKey) || '[]'))
const $ = id => document.getElementById(id)
const search = $('query')
const group = $('group')
const editor = $('editor')
const length = $('edit-length')
const width = $('edit-width')
const note = $('edit-note')
const tray = $('tray')
const narrow = matchMedia('(max-width: 800px)')
let selected
let found = []
let listScroll = 0

function make(tag, text, className) {
  const el = document.createElement(tag)
  if (text != null) el.textContent = text
  if (className) el.className = className
  return el
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#i-' + name)
  svg.setAttribute('aria-hidden', 'true')
  svg.append(use)
  return svg
}

function download(name, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const link = make('a')
  link.download = name
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
$('download').onclick = () => download('fieldbook.json', catalog)
$('download-tray').onclick = () => download('fieldbook-tray.json', { specimens: trayRecords() })

// Keep only the identifiers in the tray. Every view reads the saved record.
function trayRecords() {
  return Array.from(picks, id => records.get(id))
}

function setPickButton(button, id, full = false) {
  const picked = picks.has(id)
  const text = picked ? 'Remove from tray' : 'Add to tray'
  button.classList.toggle('picked', picked)
  button.replaceChildren(icon(picked ? 'check' : 'plus'))
  if (full) button.append(text)
  button.title = text
  button.setAttribute('aria-label', text + ' ' + id)
  button.setAttribute('aria-pressed', picked)
  button.onclick = () => togglePick(id)
}

function togglePick(id) {
  if (picks.has(id)) picks.delete(id)
  else picks.add(id)
  localStorage.setItem(trayKey, JSON.stringify([...picks]))
  $('tray-count').textContent = picks.size
  for (const button of $('records').querySelectorAll('.quick')) {
    if (button.value === id) setPickButton(button, id)
  }
  if (selected?.id === id) setPickButton($('pick'), id, true)
  $('message').textContent = id + (picks.has(id) ? ' added to tray.' : ' removed from tray.')
}

function ratio(record) {
  return (record.lengthMm / record.widthMm).toFixed(3)
}

function specimenButton(record, inTray) {
  const button = make('button', null, 'specimen plain')
  button.value = record.id
  const text = make('span', null, 'legend')
  const sub = make('span', null, 'sub')
  sub.append(make('b', record.id))
  if (!inTray) sub.append(make('span', record.locality))
  text.append(make('i', record.taxon), sub)
  button.append(illustration(record), text)
  button.onclick = () => {
    if (inTray) {
      tray.close()
      if (!found.includes(record)) clearFilters()
    }
    if (record !== selected || editor.hidden) show(record)
    if (narrow.matches) {
      if (!document.body.classList.contains('inspecting')) listScroll = window.scrollY
      document.body.classList.add('inspecting')
      scrollTo(0, 0)
    }
    if (inTray || narrow.matches) $('identity').focus({ preventScroll: true })
    if (!narrow.matches && $('detail').getBoundingClientRect().top < 60) scrollTo(0, 0)
  }
  return button
}

function renderTray() {
  $('tray-empty').hidden = picks.size > 0
  $('compare').hidden = !picks.size
  $('download-tray').disabled = !picks.size
  $('tray-total').textContent = picks.size
  $('picks').replaceChildren(...trayRecords().map((record, index) => {
    const li = make('li', null, 'row')
    const remove = make('button', null, 'remove icon plain')
    remove.title = 'Remove from tray'
    remove.setAttribute('aria-label', 'Remove ' + record.id + ' from tray')
    remove.append(icon('close'))
    remove.onclick = () => {
      togglePick(record.id)
      renderTray()
      const buttons = $('picks').querySelectorAll('.remove')
      const next = buttons[index] || buttons[index - 1] || $('browse')
      next.focus()
    }
    li.append(specimenButton(record, true), make('span', record.locality, 'site'))
    for (const [label, text] of [
      ['Length', record.lengthMm + ' mm'], ['Width', record.widthMm + ' mm'], ['Length / width', ratio(record)]
    ]) {
      const metric = make('span', null, 'metric')
      metric.append(make('span', label, 'small-label'), text)
      li.append(metric)
    }
    li.append(remove)
    return li
  }))
}

$('tray-count').textContent = picks.size
$('open-tray').onclick = () => {
  renderTray()
  tray.showModal()
  tray.querySelector('.tray-body').scrollTop = 0
}
$('close').onclick = () => tray.close()
$('browse').onclick = () => {
  tray.close()
  if (narrow.matches && editor.hidden) backToList()
}
tray.onclick = event => {
  if (event.target === tray) tray.close()
}

for (const value of new Set(specimens.map(s => s.group))) group.add(new Option(value, value))

function clearFilters() {
  search.value = group.value = ''
  filter()
}

function filter() {
  const term = search.value.trim().toLowerCase()
  found = specimens.filter(s =>
    (!group.value || group.value === s.group) &&
    [s.id, s.taxon, s.locality, s.formation].some(value => value.toLowerCase().includes(term))
  )
  $('count').textContent = found.length + ' of ' + specimens.length
  $('empty').hidden = !!found.length
  $('records').replaceChildren(...found.map(record => {
    const row = make('li')
    const add = make('button', null, 'quick icon')
    add.value = record.id
    setPickButton(add, record.id)
    row.append(specimenButton(record, false), add)
    return row
  }))
  if (selected && found.includes(selected)) highlight()
  else show(found[0])
}

function highlight() {
  for (const button of $('records').querySelectorAll('.specimen')) {
    if (button.value === selected?.id) button.setAttribute('aria-current', 'true')
    else button.removeAttribute('aria-current')
  }
}

function backToList() {
  document.body.classList.remove('inspecting')
  if (!editor.hidden) show(selected)
  scrollTo(0, listScroll)
  const active = $('records').querySelector('[aria-current]')
  if (active) active.focus({ preventScroll: true })
}

$('back').onclick = backToList
$('reset').onclick = () => { clearFilters(); search.focus() }
search.oninput = group.onchange = filter
narrow.onchange = () => {
  document.body.classList.toggle('inspecting', narrow.matches && !editor.hidden)
}

function show(record) {
  selected = record
  highlight()
  editor.hidden = true
  $('reading').hidden = $('edit-mobile').hidden = $('note-row').hidden = false
  $('feedback').textContent = ''
  $('detail').hidden = !record
  $('blank').hidden = !!record
  if (!record) return
  $('number').textContent = record.id
  $('identity').textContent = record.taxon
  $('identity').setAttribute('aria-label', record.id + ' ' + record.taxon)
  $('kind').textContent = record.group
  $('figure').replaceChildren(illustration(record))
  for (const key of ['locality', 'formation', 'age', 'note']) $(key).textContent = record[key]
  for (const key of ['length', 'width']) $(key).replaceChildren(String(record[key + 'Mm']), make('small', ' mm'))
  $('ratio').textContent = ratio(record)
  setPickButton($('pick'), record.id, true)
  const edits = history.filter(edit => edit.id === record.id).reverse()
  $('no-history').hidden = !!edits.length
  $('history').replaceChildren(...edits.map(edit => {
    const li = make('li')
    const time = make('time', new Date(edit.editedAt).toLocaleString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
    }))
    time.dateTime = time.title = edit.editedAt
    li.append(time)
    for (const [name, value] of [['Before', edit.before], ['After', edit.after]]) {
      const line = make('div')
      line.append(make('b', name), make('span', value.lengthMm + ' × ' + value.widthMm + ' mm'), make('span', value.note))
      li.append(line)
    }
    return li
  }))
}

function clearError() {
  $('error').textContent = ''
  for (const field of [length, width]) field.removeAttribute('aria-invalid')
}

$('edit').onclick = $('edit-mobile').onclick = () => {
  length.value = selected.lengthMm
  width.value = selected.widthMm
  note.value = selected.note
  clearError()
  $('reading').hidden = $('edit-mobile').hidden = $('note-row').hidden = true
  editor.hidden = false
  length.focus({ preventScroll: true })
  editor.scrollIntoView({ block: 'nearest' })
}

function finishEditing() {
  show(selected)
  const button = narrow.matches ? $('edit-mobile') : $('edit')
  button.focus()
}

length.oninput = width.oninput = clearError
$('cancel').onclick = finishEditing
editor.onkeydown = e => {
  if (e.key === 'Escape') finishEditing()
}
editor.onsubmit = event => {
  event.preventDefault()
  const invalid = [length, width].filter(field => !(field.valueAsNumber > 0))
  if (invalid.length) {
    for (const field of invalid) field.setAttribute('aria-invalid', 'true')
    $('error').textContent = 'Length and width must both be greater than zero.'
    invalid[0].focus()
    editor.scrollIntoView({ block: 'nearest' })
    return
  }
  const { lengthMm, widthMm, note: oldNote } = selected
  const before = { lengthMm, widthMm, note: oldNote }
  const after = { lengthMm: length.valueAsNumber, widthMm: width.valueAsNumber, note: note.value }
  if (Object.keys(before).some(field => before[field] !== after[field])) {
    history.push({ id: selected.id, editedAt: new Date().toISOString(), before, after })
    Object.assign(selected, after)
    localStorage.setItem(key, JSON.stringify(catalog))
  }
  finishEditing()
  $('feedback').textContent = 'Saved'
}
filter()
