import { plate } from './plates.js'

const key = 'fieldbook-fossils-v1'
const saved = localStorage.getItem(key)
const catalog = saved ? JSON.parse(saved) : await (await fetch('specimens.json')).json()
const byId = id => document.getElementById(id)
const editor = byId('editor')
const search = byId('query')
const group = byId('group')
const length = byId('edit-length')
const width = byId('edit-width')
const note = byId('edit-note')
const tray = byId('tray')
const byCode = new Map(catalog.specimens.map(s => [s.id, s]))
const trayKey = key + '-tray'
const picks = new Set(JSON.parse(localStorage.getItem(trayKey) || '[]'))
const small = matchMedia('(max-width: 850px)')
let selected
let listPosition = 0

const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>'
function element(tag, text, className) {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  if (className) node.className = className
  return node
}

function sketch(record) {
  const img = new Image()
  img.src = plate(record)
  img.alt = ''
  return img
}

for (const value of new Set(catalog.specimens.map(s => s.group))) {
  group.add(new Option(value, value))
}

function values({ lengthMm, widthMm, note }) {
  return { lengthMm, widthMm, note }
}
const describe = item => item.lengthMm + ' × ' + item.widthMm + ' mm'

function showHistory() {
  const edits = catalog.history.filter(entry => entry.id === selected.id)
  byId('edits').textContent = '(' + edits.length + ')'
  byId('no-history').hidden = edits.length > 0
  byId('history').replaceChildren(...edits.reverse().map(edit => {
    const li = element('li')
    const date = element('time', new Date(edit.editedAt).toLocaleString('en-GB', {
      day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit'
    }))
    date.dateTime = date.title = edit.editedAt
    li.append(date)
    for (const [label, entry] of [['Before', edit.before], ['After', edit.after]]) {
      const block = element('div')
      block.append(element('strong', label), element('span', describe(entry) + '\n' + entry.note))
      li.append(block)
    }
    return li
  }))
}

function show(record) {
  if (selected !== record) byId('timeline').open = false
  selected = record
  editor.hidden = true
  byId('reading').hidden = false
  byId('feedback').textContent = ''
  byId('detail').hidden = !record
  for (const button of byId('records').querySelectorAll('.record')) {
    if (button.value === record?.id) button.setAttribute('aria-current', 'true')
    else button.removeAttribute('aria-current')
  }
  if (!record) return
  byId('engraving').replaceChildren(sketch(record))
  byId('engraving').setAttribute('role','img')
  byId('engraving').setAttribute('aria-label', record.group + ' illustration, not to scale')
  byId('code').textContent = record.id
  byId('identity').textContent = record.taxon
  byId('locality').textContent = record.locality
  byId('formation').textContent = record.formation
  byId('age').textContent = record.age
  byId('kind').textContent = record.group
  byId('length').textContent = record.lengthMm + ' mm'
  byId('width').textContent = record.widthMm + ' mm'
  byId('note').textContent = record.note || 'No note.'
  showHistory()
  reflectPicks()
}

function openRecord(record) {
  show(record)
  if (small.matches) {
    listPosition = window.scrollY
    document.body.classList.add('inspecting')
    window.scrollTo(0, 0)
    byId('back').focus({preventScroll:true})
  } else {
    byId('detail').scrollIntoView({block:'nearest'})
  }
}

function backToList() {
  if (!document.body.classList.contains('inspecting')) return
  document.body.classList.remove('inspecting')
  show(selected)
  window.scrollTo(0, listPosition)
  byId('records').querySelector('[aria-current]')?.focus({preventScroll:true})
}
byId('back').onclick = backToList
small.onchange = () => document.body.classList.remove('inspecting')

function recordRow(record) {
  const li = element('li')
  const button = element('button', undefined, 'record')
  button.value = record.id
  const label = element('span', undefined, 'label')
  label.append(element('i', record.taxon), element('b', record.id), element('span', record.locality, 'site'))
  button.append(sketch(record), label, element('span', describe(record), 'measure'))
  button.onclick = () => openRecord(record)
  const toggle = element('button', undefined, 'toggle')
  toggle.value = record.id
  toggle.onclick = () => togglePick(record)
  li.append(button, toggle)
  return li
}

function filter() {
  const term = search.value.trim().toLowerCase()
  const found = catalog.specimens.filter(s =>
    (!group.value || group.value === s.group) &&
    [s.id, s.taxon, s.locality, s.formation].some(value => value.toLowerCase().includes(term))
  )
  byId('count').textContent = found.length + ' of ' + catalog.specimens.length
  byId('no-results').hidden = found.length > 0
  byId('records').replaceChildren(...found.map(recordRow))
  show(found.includes(selected) ? selected : found[0])
}

search.oninput = group.onchange = filter
byId('reset').onclick = () => {
  search.value = group.value = ''
  filter()
  search.focus()
}

byId('edit').onclick = () => {
  length.value = selected.lengthMm
  width.value = selected.widthMm
  note.value = selected.note
  byId('errors').textContent = ''
  for (const input of [length, width]) input.removeAttribute('aria-invalid')
  byId('reading').hidden = true
  editor.hidden = false
  length.focus()
  editor.scrollIntoView({block:'nearest'})
}

byId('cancel').onclick = () => {
  show(selected)
  byId('edit').focus()
}
function validate() {
  let invalid
  for (const input of [length, width]) {
    const valid = input.valueAsNumber > 0
    if (!valid && !invalid) invalid = input
    input.setAttribute('aria-invalid', String(!valid))
  }
  byId('errors').textContent = invalid ? 'Enter a length and width greater than 0 mm.' : ''
  return invalid
}
editor.oninput = () => {
  if (byId('errors').textContent) validate()
}
editor.onsubmit = event => {
  event.preventDefault()
  const invalid = validate()
  if (invalid) return invalid.focus()
  const before = values(selected)
  const after = { lengthMm: length.valueAsNumber, widthMm: width.valueAsNumber, note: note.value }
  if (Object.keys(before).some(k => before[k] !== after[k])) {
    catalog.history.push({ id: selected.id, editedAt: new Date().toISOString(), before, after })
    Object.assign(selected, after)
    localStorage.setItem(key, JSON.stringify(catalog))
    byId('records').querySelector('[aria-current] .measure').textContent = describe(selected)
  }
  show(selected)
  byId('feedback').textContent = 'Changes saved'
  byId('edit').focus()
}

// Only IDs belong to the tray. Comparison and export use the saved record objects.
const chosen = () => Array.from(picks, id => byCode.get(id))
function reflectPicks() {
  byId('tray-count').textContent = picks.size
  for (const button of byId('records').querySelectorAll('.toggle')) {
    const on = picks.has(button.value)
    button.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + button.value + (on ? ' from tray' : ' to tray'))
    button.title = on ? 'Remove from tray' : 'Add to tray'
    button.classList.toggle('chosen', on)
    button.innerHTML = icon(on ? 'tick' : 'plus')
  }
  if (selected) {
    const on = picks.has(selected.id)
    byId('pick').innerHTML = on ? icon('tick')+'Remove from tray' : icon('plus')+'Add to tray'
  }
}
function togglePick(record) {
  const removing = picks.has(record.id)
  if (removing) picks.delete(record.id)
  else picks.add(record.id)
  localStorage.setItem(trayKey, JSON.stringify([...picks]))
  reflectPicks()
  byId('announcement').textContent = record.id + (removing ? ' removed from tray.' : ' added to tray.')
}
byId('pick').onclick = () => togglePick(selected)

function renderTray() {
  byId('total').textContent = '(' + picks.size + ')'
  byId('empty').hidden = picks.size > 0
  byId('comparison').hidden = byId('download-tray').disabled = picks.size === 0
  byId('picks').replaceChildren(...chosen().map((record, index) => {
    const row = element('tr')
    const heading = element('th')
    heading.scope = 'row'
    heading.append(element('strong', record.id), element('i', record.taxon))
    row.append(heading, element('td', record.locality, 'place'))
    for (const [label, value] of [
      ['Length', record.lengthMm + ' mm'],
      ['Width', record.widthMm + ' mm'],
      ['Length / width', (record.lengthMm/record.widthMm).toFixed(2)]
    ]) {
      const cell = element('td', undefined, 'number')
      cell.append(element('span', label), value)
      row.append(cell)
    }
    const action = element('td')
    const remove = element('button')
    remove.setAttribute('aria-label', 'Remove ' + record.id + ' from tray')
    remove.title = 'Remove from tray'
    remove.innerHTML = icon('cross')
    remove.onclick = () => {
      togglePick(record)
      renderTray()
      const buttons = byId('picks').querySelectorAll('button')
      const next = buttons[index] || buttons[index-1] || byId('continue')
      next.focus()
    }
    action.append(remove)
    row.append(action)
    return row
  }))
}
byId('open-tray').onclick = () => {
  renderTray()
  tray.showModal()
  tray.querySelector('.tray-body').scrollTop = 0
}
byId('close').onclick = () => tray.close()
byId('continue').onclick = () => {
  tray.close()
  backToList()
}

function download(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.download = filename
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
byId('download').onclick = () => download(catalog, 'fieldbook.json')
byId('download-tray').onclick = () => download({ specimens: chosen() }, 'fieldbook-tray.json')
filter()
