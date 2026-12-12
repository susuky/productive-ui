const key = 'fieldbook-fossils-v1'
const trayKey = 'fieldbook-fossils-tray-v1'
const saved = localStorage.getItem(key)
const catalog = saved ? JSON.parse(saved) : await (await fetch('specimens.json')).json()
const specimens = catalog.specimens
const records = new Map(specimens.map(r => [r.id, r]))
const trayIds = new Set(JSON.parse(localStorage.getItem(trayKey) || '[]').filter(id => records.has(id)))
const $ = id => document.getElementById(id)
const search = $('query')
const group = $('group')
const length = $('edit-length')
const width = $('edit-width')
const note = $('edit-note')
const dialog = $('edit-dialog')
const compact = matchMedia('(max-width: 850px)')
let selected
let editing
let view = 'catalog'
let origin = 'catalog'
let returnButton
let returnY
let catalogY = 0

function node(tag, cls, text) {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (text != null) el.textContent = text
  return el
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#i-' + name)
  svg.setAttribute('aria-hidden','true')
  svg.append(use)
  return svg
}

function art(r) {
  return 'plates/' + r.group.toLowerCase() + '.png'
}

function identityButton(r, inTray) {
  const button = node('button', 'specimen')
  button.value = r.id
  const img = node('img')
  img.alt = ''
  img.src = art(r)
  const caption = node('span', 'caption')
  caption.append(node('i', '', r.taxon))
  const meta = node('span', 'meta')
  meta.append(node('b', 'tag', r.id))
  if (!inTray) meta.append(node('span', '', r.locality))
  caption.append(meta)
  button.append(img, caption)
  const size = node('span', 'size', r.lengthMm + ' × ' + r.widthMm + ' mm')
  if (!inTray) button.append(size)
  button.onclick = () => {
    if (inTray || compact.matches) {
      origin = view
      returnButton = button
      returnY = window.scrollY
      view = 'inspect'
      $('back').lastChild.textContent = inTray ? 'Back to tray' : 'Back to catalog'
      setLayout()
      show(r)
      window.scrollTo(0, 0)
      $('identity').focus({preventScroll:true})
    } else show(r)
  }
  return button
}

function toggleButton(button, r, full) {
  const picked = trayIds.has(r.id)
  const label = (picked ? 'Remove ' : 'Add ') + r.id + (picked ? ' from tray' : ' to tray')
  button.title = label
  button.setAttribute('aria-label', label)
  button.classList.toggle('picked', picked)
  button.replaceChildren(icon(picked ? (full ? 'remove' : 'check') : 'plus'))
  if (full) button.append(picked ? 'Remove from tray' : 'Add to tray')
}

function synchronizeTray() {
  $('badge').textContent = trayIds.size
  $('tray-tab').setAttribute('aria-label', 'Teaching tray, ' + trayIds.size + ' specimens')
  for (const button of $('records').querySelectorAll('.toggle')) {
    toggleButton(button, records.get(button.value), false)
  }
  if (selected) toggleButton($('pick'), selected, true)
}

function toggle(r) {
  if (trayIds.has(r.id)) trayIds.delete(r.id)
  else trayIds.add(r.id)
  localStorage.setItem(trayKey, JSON.stringify([...trayIds]))
  synchronizeTray()
  $('announce').textContent = r.id + (trayIds.has(r.id) ? ' added to tray.' : ' removed from tray.')
}

function revision(entry) {
  const li = node('li')
  const when = node('time', '', new Date(entry.editedAt).toLocaleString('en-GB', {
    dateStyle:'medium', timeStyle:'medium', timeZone:'UTC'
  }) + ' UTC')
  when.dateTime = entry.editedAt
  li.append(when)
  for (const [title, data] of [['Before', entry.before], ['After', entry.after]]) {
    const p = node('p')
    p.append(node('b', '',title), data.lengthMm + ' × ' + data.widthMm + ' mm', node('span', '',data.note))
    li.append(p)
  }
  return li
}

function show(r) {
  selected = r
  $('feedback').textContent = ''
  $('detail').hidden = !r
  for (const button of $('records').querySelectorAll('.specimen')) {
    if (button.value === r?.id) button.setAttribute('aria-current','true')
    else button.removeAttribute('aria-current')
  }
  if (!r) return
  $('plate').src = art(r)
  $('accession').textContent = r.id
  $('identity').textContent = r.taxon
  for (const field of ['locality','formation','age','note']) $(field).textContent = r[field]
  $('kind').textContent = r.group
  $('length').textContent = r.lengthMm + ' mm'
  $('width').textContent = r.widthMm + ' mm'
  toggleButton($('pick'), r, true)
  const edits = catalog.history.filter(entry => entry.id === r.id).reverse()
  $('edits').textContent = edits.length
  $('no-history').hidden = edits.length > 0
  $('history').replaceChildren(...edits.map(revision))
  $('revisions').open = edits.length > 0
}

function filter() {
  const term = search.value.trim().toLowerCase()
  const found = specimens.filter(s =>
    (!group.value || group.value === s.group) &&
    [s.id, s.taxon, s.locality, s.formation].some(value => value.toLowerCase().includes(term))
  )
  $('count').textContent = found.length + ' of ' + specimens.length + ' specimens'
  $('no-results').hidden = found.length !== 0
  $('records').hidden = !found.length
  $('records').replaceChildren(...found.map(r => {
    const li = node('li')
    const add = node('button','toggle')
    add.value = r.id
    toggleButton(add,r,false)
    add.onclick = () => toggle(r)
    li.append(identityButton(r,false),add)
    return li
  }))
  show(found.includes(selected) ? selected : found[0])
}

function trayRecords() {
  return Array.from(trayIds, id => records.get(id))
}

function measurement(title, n, scale) {
  const cell = node('div','value')
  cell.append(node('span','label',title), n + ' mm')
  const track = node('div','track')
  const mark = node('div')
  mark.style.width = (100 * (n / scale)) + '%'
  track.append(mark)
  cell.append(track)
  return cell
}

function drawTray() {
  const picks = trayRecords()
  $('empty-tray').hidden = !!picks.length
  $('comparison').hidden = !picks.length
  $('tray-download').disabled = !picks.length
  const scale = Math.max(...picks.map(r => Math.max(r.lengthMm, r.widthMm)))
  $('picks').replaceChildren(...picks.map((r, index) => {
    const li = node('li')
    const remove = node('button','remove')
    remove.title = 'Remove ' + r.id + ' from tray'
    remove.setAttribute('aria-label',remove.title)
    remove.append(icon('remove'))
    remove.onclick = () => {
      toggle(r)
      drawTray()
      const buttons = $('picks').querySelectorAll('.remove')
      ;(buttons[index] || buttons[index-1] || $('browse')).focus({preventScroll:true})
    }
    const ratio = node('div','ratio')
    ratio.append(node('span','label','Length / width'),(r.lengthMm / r.widthMm).toFixed(3))
    const edit = node('button','row-edit')
    edit.title = 'Edit record ' + r.id
    edit.setAttribute('aria-label', edit.title)
    edit.append(icon('edit'))
    edit.onclick = () => openEditor(r)
    li.append(identityButton(r,true), node('span','site',r.locality),
      measurement('Length',r.lengthMm,scale), measurement('Width',r.widthMm,scale),ratio,edit,remove)
    return li
  }))
}

function setLayout() {
  $('study').dataset.view = view
  $('catalog').hidden = view !== 'catalog'
  $('tray').hidden = view !== 'tray'
  $('detail').hidden = view === 'tray' || !selected
  for (const tab of ['catalog','tray']) {
    const button = $(tab+'-tab')
    if ((view==='inspect' ? origin : view) === tab) button.setAttribute('aria-current', 'page')
    else button.removeAttribute('aria-current')
  }
}

function navigate(dest) {
  if (view==='catalog') catalogY = window.scrollY
  if (view==='inspect' && origin==='catalog') catalogY = returnY
  view = dest
  if (view==='catalog') filter()
  else drawTray()
  setLayout()
  window.scrollTo(0,view==='catalog' ? catalogY : 0)
}

$('back').onclick = () => {
  const id = returnButton.value
  navigate(origin)
  const source = $(origin === 'tray' ? 'picks' : 'records')
  const target = Array.from(source.querySelectorAll('.specimen')).find(b => b.value === id)
  window.scrollTo(0,returnY)
  ;(target || $(origin+'-tab')).focus({preventScroll:true})
}
$('tray-tab').onclick = () => navigate('tray')
$('catalog-tab').onclick = $('browse').onclick = () => navigate('catalog')
$('pick').onclick = () => toggle(selected)
$('reset').onclick = () => {
  group.value = search.value = ''
  filter()
  search.focus()
}

function openEditor(r) {
  editing = r
  $('editing').textContent = r.id + '  ' + r.taxon
  length.value = r.lengthMm
  width.value = r.widthMm
  note.value = r.note
  for (const input of [length,width]) input.setCustomValidity('')
  dialog.showModal()
}

$('edit').onclick = () => openEditor(selected)
$('cancel').onclick = () => dialog.close()
for (const input of [length,width]) {
  input.oninput = () => input.setCustomValidity(input.valueAsNumber <= 0 ? 'Enter a positive measurement.' : '')
}

$('editor').onsubmit = event => {
  event.preventDefault()
  const {lengthMm, widthMm, note:oldNote} = editing
  const before = {lengthMm, widthMm, note:oldNote}
  const after = {lengthMm:length.valueAsNumber, widthMm:width.valueAsNumber, note:note.value}
  if (!(after.lengthMm > 0 && after.widthMm > 0)) return
  if (Object.keys(before).some(k => before[k] !== after[k])) {
    catalog.history.push({id:editing.id, editedAt:new Date().toISOString(), before, after})
    Object.assign(editing,after)
    localStorage.setItem(key,JSON.stringify(catalog))
  }
  dialog.close()
  if (view==='tray') {
    drawTray()
    $('picks').children[Array.from(trayIds).indexOf(editing.id)].querySelector('.row-edit').focus()
    $('announce').textContent = 'Saved ' + editing.id
  } else {
    show(editing)
    if (view==='catalog') filter()
    $('feedback').textContent = 'Saved'
  }
}

function download(filename,data) {
  const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'})
  const link = document.createElement('a')
  link.download = filename
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
}

$('download').onclick = () => download('fieldbook.json',catalog)
$('tray-download').onclick = () => download('fieldbook-tray.json',{specimens:trayRecords()})
for (const value of new Set(specimens.map(s => s.group))) group.add(new Option(value,value))
search.oninput = group.onchange = filter
filter()
synchronizeTray()
setLayout()
