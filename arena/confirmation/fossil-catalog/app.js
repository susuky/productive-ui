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
let selected

for (const value of new Set(catalog.specimens.map(s => s.group))) {
  group.add(new Option(value, value))
}

function values({ lengthMm, widthMm, note }) {
  return { lengthMm, widthMm, note }
}

function describe(entry) {
  return entry.lengthMm + ' × ' + entry.widthMm + ' mm — ' + entry.note
}

function show(record) {
  selected = record
  editor.hidden = true
  byId('reading').hidden = false
  byId('feedback').textContent = ''
  byId('detail').hidden = !record
  for (const button of byId('records').querySelectorAll('button')) {
    if (button.value === record?.id) button.setAttribute('aria-current', 'true')
    else button.removeAttribute('aria-current')
  }
  if (!record) return
  byId('identity').textContent = record.id + ' · ' + record.taxon
  byId('locality').textContent = record.locality
  byId('formation').textContent = record.formation
  byId('age').textContent = record.age
  byId('kind').textContent = record.group
  byId('length').textContent = record.lengthMm + ' mm'
  byId('width').textContent = record.widthMm + ' mm'
  byId('note').textContent = record.note
  const edits = catalog.history.filter(entry => entry.id === record.id)
  byId('no-history').hidden = edits.length > 0
  byId('history').replaceChildren(...edits.map(edit => {
    const li = document.createElement('li')
    li.textContent = edit.editedAt + '\n' + describe(edit.before) + '\n→ ' + describe(edit.after)
    return li
  }))
}

function filter() {
  const term = search.value.trim().toLowerCase()
  const found = catalog.specimens.filter(s =>
    (!group.value || group.value === s.group) &&
    [s.id, s.taxon, s.locality, s.formation].some(value => value.toLowerCase().includes(term))
  )
  byId('count').textContent = found.length ? found.length + ' of ' + catalog.specimens.length : 'No matching specimens'
  byId('records').replaceChildren(...found.map(record => {
    const li = document.createElement('li')
    const button = document.createElement('button')
    button.value = record.id
    button.textContent = record.id + ' · ' + record.taxon
    button.onclick = () => show(record)
    li.append(button)
    return li
  }))
  show(found.includes(selected) ? selected : found[0])
}

search.oninput = group.onchange = filter
byId('edit').onclick = () => {
  length.value = selected.lengthMm
  width.value = selected.widthMm
  note.value = selected.note
  for (const input of [length, width]) input.setCustomValidity('')
  byId('reading').hidden = true
  editor.hidden = false
  length.focus()
}

for (const input of [length, width]) {
  input.oninput = () => input.setCustomValidity(input.valueAsNumber === 0 ? 'Enter a positive measurement.' : '')
}

byId('cancel').onclick = () => {
  show(selected)
  byId('edit').focus()
}

editor.onsubmit = event => {
  event.preventDefault()
  const before = values(selected)
  const after = { lengthMm: length.valueAsNumber, widthMm: width.valueAsNumber, note: note.value }
  if (Object.keys(before).some(k => before[k] !== after[k])) {
    catalog.history.push({ id: selected.id, editedAt: new Date().toISOString(), before, after })
    Object.assign(selected, after)
    localStorage.setItem(key, JSON.stringify(catalog))
  }
  show(selected)
  byId('feedback').textContent = 'Saved'
  byId('edit').focus()
}

byId('download').onclick = () => {
  const blob = new Blob([JSON.stringify(catalog, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.download = 'fieldbook.json'
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

filter()
