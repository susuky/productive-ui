import { drawing } from './plates.js'

const $ = id => document.getElementById(id)
const main = document.querySelector('main')
const narrow = matchMedia('(max-width: 800px)')
const key = 'fieldbook-fossils-v1'
const trayKey = key + '-tray'
let catalog, selected, picks = [], visible = []
let pane = 'catalog', fromTray = false
const drafts = new Map()
const query = $('query'), group = $('group'), editor = $('editor')
const length = $('edit-length'), width = $('edit-width'), note = $('edit-note')
const paths = {
  down: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  tray: 'M3 13 6 5h12l3 8v6H3zM3 13h5l1.5 3h5L16 13h5',
  find: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
  plus: 'M12 5v14M5 12h14',
  check: 'M4 12l5 5L20 6',
  close: 'M6 6l12 12M6 18 18 6',
  back: 'M10 5l-7 7 7 7M3 12h18',
  edit: 'M4 20l5-1L21 7l-4-4L5 15zm10-14 4 4'
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  svg.innerHTML = '<path d="' + paths[name] + '"/>'
  return svg
}
for (const i of document.querySelectorAll('[data-icon]')) i.replaceWith(icon(i.dataset.icon))
function el(tag, cls, text) {
  const item = document.createElement(tag)
  if (cls) item.className = cls
  if (text !== undefined) item.textContent = text
  return item
}
function store(key, data) {
  try {
    localStorage.setItem(key,JSON.stringify(data))
    $('problem').textContent = ''
    return true
  } catch {
    $('problem').textContent = 'Could not save in this browser. Free up local storage and try again.'
    return false
  }
}
function specimen(id) {
  return catalog.specimens.find(s => s.id === id)
}
function values({lengthMm, widthMm, note}) { return {lengthMm, widthMm, note} }
const describe = data => data.lengthMm + ' × ' + data.widthMm + ' mm\n' + data.note

function trayState(button, id, large = false) {
  const included = picks.includes(id)
  const label = included ? 'Remove from tray' : 'Add to tray'
  button.className = (large ? 'add' : 'select') + (included ? ' chosen' : '')
  button.setAttribute('aria-label', label + ' · ' + id)
  button.title = label + ' · ' + id
  button.replaceChildren(icon(included ? 'check' : 'plus'))
  if (large) button.append(included ? 'In tray' : label)
  button.onclick = () => toggle(id)
}
function toggle(id) {
  const index = picks.indexOf(id)
  const next = index < 0 ? [...picks,id] : picks.filter(p => p !== id)
  if (!store(trayKey,next)) return
  picks = next
  const removing = $('picks').contains(document.activeElement)
  renderTray()
  if (selected) trayState($('pick'),selected.id,true)
  for (const button of $('records').querySelectorAll('.select')) trayState(button,button.value)
  if (removing) {
    const neighbor = $('picks').children[Math.min(picks.length-1,index)]
    ;(neighbor?.querySelector('.remove') ?? $('close-tray')).focus()
  }
  $('announce').textContent = id + (index < 0 ? ' added to tray. ' : ' removed from tray. ') + picks.length + ' selected.'
}
function identity(s) {
  const text = el('span','name')
  text.append(el('span','id',s.id),el('em','taxon',s.taxon),el('span','site',s.locality))
  return text
}
function metric(value, label) {
  const box = el('span','measure')
  box.append(el('span','unit-label',label), document.createTextNode(value + ' '), el('span','unit','mm'))
  return box
}
function row(s) {
  const li = el('li','row')
  const button = el('button','record')
  button.value = s.id
  const plate = el('span','thumb')
  plate.innerHTML = drawing(s, true)
  button.append(plate,identity(s),metric(s.lengthMm,'Length'),metric(s.widthMm,'Width'))
  button.onclick = () => openRecord(s,false)
  const action = el('button')
  action.value = s.id
  trayState(action,s.id)
  li.append(button,action)
  return li
}
function list() {
  const term = query.value.trim().toLowerCase()
  visible = catalog.specimens.filter(r => (!group.value || r.group === group.value) &&
    [r.id,r.taxon,r.locality,r.formation].some(v => v.toLowerCase().includes(term)))
  $('count').textContent = visible.length + ' of ' + catalog.specimens.length
  $('records').replaceChildren(...visible.map(row))
  $('no-match').hidden = !!visible.length
  for (const b of $('records').querySelectorAll('.record')) {
    if (b.value === selected?.id) b.setAttribute('aria-current','true')
  }
}
function filter() {
  list()
  if (pane === 'tray') return
  if (!visible.includes(selected)) {
    fromTray = false
    selected = visible[0]
    renderDetail()
  }
  display('catalog')
}
function renderTray() {
  $('tray-count').textContent = $('amount').textContent = picks.length
  $('empty-tray').hidden = !!picks.length
  $('tray-json').disabled = !picks.length
  $('picks').replaceChildren(...picks.map(id => {
    const s = specimen(id)
    const li = el('li')
    const button = el('button','compare')
    const plate = el('span','thumb')
    plate.innerHTML = drawing(s,true)
    const stats = el('span','stats')
    const ratio = el('span','measure')
    ratio.append(el('span','unit-label','L/W'),(s.lengthMm/s.widthMm).toFixed(3))
    stats.append(metric(s.lengthMm,'Length'), metric(s.widthMm,'Width'), ratio)
    button.append(plate,identity(s),stats)
    button.onclick = () => openRecord(s,true)
    const remove = el('button','remove')
    remove.setAttribute('aria-label','Remove ' + id + ' from tray')
    remove.title = 'Remove ' + id + ' from tray'
    remove.append(icon('close'))
    remove.onclick = () => toggle(id)
    li.append(button,remove)
    return li
  }))
}
function history(s) {
  const edits = catalog.history.filter(e => e.id === s.id).reverse()
  $('no-history').hidden = !!edits.length
  $('history-count').textContent = edits.length
  $('history').replaceChildren(...edits.map(edit => {
    const li = el('li')
    const time = el('time',null,edit.editedAt)
    li.append(time, el('b',null,'Before'), el('span',null,describe(edit.before)),el('b',null,'After'),el('span',null,describe(edit.after)))
    return li
  }))
}
function renderDetail() {
  const s = selected
  $('feedback').textContent = ''
  for (const b of $('records').querySelectorAll('.record')) {
    if (b.value === s?.id) b.setAttribute('aria-current','true')
    else b.removeAttribute('aria-current')
  }
  if (!s) return
  $('back').lastElementChild.textContent = fromTray ? 'Tray' : 'Catalog'
  $('back').classList.toggle('to-tray',fromTray)
  $('accession').textContent = s.id
  $('species').textContent = s.taxon
  $('kind').textContent = s.group
  for (const k of ['age','locality','formation','note']) $(k).textContent = s[k]
  $('length').textContent = s.lengthMm + ' mm'
  $('width').textContent = s.widthMm + ' mm'
  $('drawing').innerHTML = drawing(s)
  trayState($('pick'),s.id,true)
  history(s)
  const draft = drafts.get(s.id)
  editor.hidden = !draft
  $('reading').hidden = !!draft
  if (draft) {
    length.value = draft.length
    width.value = draft.width
    note.value = draft.note
    clearError()
  }
}

const scroll = {catalog:0, tray:0, detail:0}
function display(next, moveFocus=false, restore=false) {
  const previous = pane
  if (narrow.matches && pane !== next) scroll[pane] = window.scrollY
  pane = next
  main.dataset.pane = next
  $('tray').hidden = next !== 'tray'
  $('tray-toggle').setAttribute('aria-expanded',next === 'tray')
  $('detail').hidden = !selected || next === 'tray'
  $('unselected').hidden = !!selected || next === 'tray'
  if (moveFocus) {
    const title = next === 'tray' ? $('tray-title') : next === 'detail' ? $('identity') : $('catalog-title')
    let target = title
    if (restore) {
      const options = next === 'tray' ? $('picks').querySelectorAll('.compare') : $('records').querySelectorAll('.record')
      target = Array.from(options).find(x => x.querySelector('.id').textContent === selected?.id) || title
    }
    target.focus({preventScroll:true})
    if (narrow.matches && previous !== next) window.scrollTo(0,restore ? scroll[next] : 0)
    if (!narrow.matches && next !== 'catalog') $('inspector').scrollTop = 0
    if (target.getBoundingClientRect().top < document.querySelector('header').offsetHeight ||
        target.getBoundingClientRect().top > innerHeight) target.scrollIntoView({block:'nearest'})
  }
}
function openRecord(s, viaTray) {
  if (selected !== s) $('log').open = false
  selected = s
  fromTray = viaTray
  renderDetail()
  display('detail',narrow.matches || viaTray)
  if (!narrow.matches) $('inspector').scrollTop = 0
}
function backToCatalog() {
  fromTray = false
  if (!visible.includes(selected)) selected = visible[0]
  renderDetail()
  display('catalog',true,true)
}
$('back').onclick = () => fromTray ? display('tray',true,true) : backToCatalog()
$('close-tray').onclick = backToCatalog
$('tray-toggle').onclick = () => pane === 'tray' ? backToCatalog() : display('tray',true)
$('home').onclick = e => { e.preventDefault(); backToCatalog() }
$('clear').onclick = () => {
  group.value = query.value = ''
  filter()
  query.focus()
}
group.onchange = query.oninput = filter

function clearError() {
  $('invalid').textContent = ''
  for (const item of [length,width]) item.removeAttribute('aria-invalid')
}
$('edit').onclick = () => {
  const s = selected
  drafts.set(s.id,{length:s.lengthMm,width:s.widthMm,note:s.note})
  renderDetail()
  length.focus()
  editor.scrollIntoView({block:'nearest'})
}
editor.oninput = () => {
  clearError()
  drafts.set(selected.id,{length:length.value,width:width.value,note:note.value})
}
$('cancel').onclick = () => {
  drafts.delete(selected.id)
  renderDetail()
  $('edit').focus()
}
editor.onsubmit = event => {
  event.preventDefault()
  const invalid = [length,width].filter(field => !(field.valueAsNumber > 0))
  if (invalid.length) {
    for (const field of invalid) field.setAttribute('aria-invalid','true')
    $('invalid').textContent = 'Length and width must both be greater than zero.'
    invalid[0].focus()
    return
  }
  const before = values(selected)
  const after = {lengthMm:length.valueAsNumber, widthMm:width.valueAsNumber, note:note.value}
  const changed = Object.keys(before).some(k => before[k] !== after[k])
  if (changed) {
    const edit = {id:selected.id,editedAt:new Date().toISOString(),before,after}
    const next = {...catalog,
      specimens:catalog.specimens.map(s => s === selected ? {...s,...after} : s),
      history:[...catalog.history,edit]
    }
    if (!store(key,next)) return
    catalog = next
    selected = specimen(edit.id)
    list()
    renderTray()
  }
  drafts.delete(selected.id)
  renderDetail()
  $('feedback').textContent = changed ? 'Saved' : 'No changes'
  $('edit').focus()
}
function download(name, data) {
  const blob = new Blob([JSON.stringify(data,null,2)],{type:'application/json'})
  const link = document.createElement('a')
  link.download = name
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
}
$('download').onclick = () => download('fieldbook.json',catalog)
$('tray-json').onclick = () => download('fieldbook-tray.json',{specimens:picks.map(specimen)})

function fitLayout() {
  for (const heading of [$('identity'),$('tray-title')]) {
    heading.setAttribute('aria-level', narrow.matches ? '1' : '2')
  }
  query.placeholder = narrow.matches ? 'Search…' : 'Search specimens, sites, IDs…'
}
fitLayout()
narrow.addEventListener('change', fitLayout)

async function load() {
  const saved = localStorage.getItem(key)
  catalog = saved ? JSON.parse(saved) : await (await fetch('specimens.json')).json()
  picks = (JSON.parse(localStorage.getItem(trayKey)) || []).filter(specimen)
  for (const name of new Set(catalog.specimens.map(s => s.group))) group.add(new Option(name,name))
  filter()
  renderTray()
  window.addEventListener('storage',event => {
    if (!event.newValue) return
    if (event.key === key) {
      catalog = JSON.parse(event.newValue)
      selected = specimen(selected?.id)
      renderDetail()
    } else if (event.key === trayKey) {
      picks = JSON.parse(event.newValue).filter(specimen)
      if (selected) trayState($('pick'),selected.id,true)
    } else return
    list()
    renderTray()
  })
}
load().catch(() => {
  $('count').textContent = ''
  $('problem').textContent = 'Could not open the local catalog. '
  const retry = el('button',null,'Retry')
  retry.onclick = () => location.reload()
  $('problem').append(retry)
})

