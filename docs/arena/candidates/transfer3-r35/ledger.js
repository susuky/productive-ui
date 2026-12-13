'use strict'
const key = 'room-ledger/v1'
const initial = {
  format: key,
  rooms: [
    {"id":"f2-201","floor":"2F","name":"201","status":"完成","note":"已換床單"},
    {"id":"f2-202","floor":"2F","name":"202","status":"待檢","note":""},
    {"id":"f2-203","floor":"2F","name":"203","status":"待修","note":"衣櫃把手鬆動"},
    {"id":"f2-204","floor":"2F","name":"204","status":"待檢","note":"補兩條浴巾"},
    {"id":"f2-205","floor":"2F","name":"205","status":"完成","note":""},
    {"id":"f2-206","floor":"2F","name":"206","status":"待檢","note":""},
    {"id":"f2-lounge","floor":"2F","name":"交誼廳","status":"待修","note":"西窗卡住"},
    {"id":"f3-301","floor":"3F","name":"301","status":"待檢","note":""},
    {"id":"f3-302","floor":"3F","name":"302","status":"完成","note":""},
    {"id":"f3-303","floor":"3F","name":"303","status":"待檢","note":"補水"},
    {"id":"f3-304","floor":"3F","name":"304","status":"待修","note":"抽風機異音"},
    {"id":"f3-305","floor":"3F","name":"305","status":"完成","note":""},
    {"id":"f3-306","floor":"3F","name":"306","status":"待檢","note":""},
    {"id":"f3-lounge","floor":"3F","name":"交誼廳","status":"待檢","note":"茶水櫃少一個杯子"}
  ],
  filters: { floor: 'all', status: 'all' },
  selectedId: 'f2-201',
  undo: null
}
const $ = id => document.getElementById(id)
const statuses = ['待檢', '待修', '完成']
const symbols = {'待檢':'clock', '待修':'wrench', '完成':'checked'}
const form = $('details')
const states = form.elements.namedItem('state')
const selected = () => ledger.rooms.find(room => room.id === ledger.selectedId)
const label = room => room.floor + ' ' + room.name
const matches = (room, filters = ledger.filters) =>
  (filters.floor === 'all' || room.floor === filters.floor) &&
  (filters.status === 'all' || room.status === filters.status)
const text = (tag, value, className) => {
  const el = document.createElement(tag)
  if (className) el.className = className
  el.textContent = value
  return el
}
function symbol(name) {
  const ns = 'http://www.w3.org/2000/svg'
  const icon = document.createElementNS(ns,'svg')
  icon.setAttribute('aria-hidden','true')
  const use = document.createElementNS(ns,'use')
  use.setAttribute('href','#' + name)
  icon.append(use)
  return icon
}

function options(id, items, value, all) {
  $(id).replaceChildren(new Option(all, 'all'), ...items.map(v => new Option(v,v)))
  $(id).value = value
}
function syncFilters() {
  $('floor').value = ledger.filters.floor
  $('filter').value = ledger.filters.status
}

function groupRooms(rooms) {
  const floors = new Map()
  for (const room of rooms) {
    if (!floors.has(room.floor)) floors.set(room.floor, [])
    floors.get(room.floor).push(room)
  }
  return floors
}

function roomButton(room) {
  const pick = document.createElement('button')
  pick.type = 'button'
  pick.className = 'pick'
  pick.dataset.state = room.status
  pick.setAttribute('aria-label', '選取 ' + label(room) + ' ' + room.status + (room.note ? ' ' + room.note : ''))
  pick.setAttribute('aria-current', String(ledger.selectedId === room.id))
  pick.title = label(room) + ' · ' + room.status + (room.note ? '\n' + room.note : '')
  const status = text('span','','badge')
  status.append(symbol(symbols[room.status]), text('span',room.status))
  pick.append(text('strong',room.name),status)
  if (room.note) pick.append(text('span',room.note,'summary'))
  pick.onclick = () => choose(room, true)
  return pick
}

function showBoard() {
  const rooms = ledger.rooms.filter(room => matches(room))
  $('count').textContent = rooms.length + ' / ' + ledger.rooms.length + ' 間'
  $('count').title = '篩選結果 / 總房間數'
  $('export').title = '匯出全部 ' + ledger.rooms.length + ' 間的巡房工作檔'
  $('list').replaceChildren()
  const groups = groupRooms(rooms)
  for (const [floor, items] of groups) {
    const section = text('section','','storey')
    const heading = text('h2',floor)
    const done = items.filter(item => item.status === '完成').length
    heading.append(text('span', '完成 ' + done + ' / ' + items.length))
    const grid = text('div','','rooms')
    grid.append(...items.map(roomButton))
    section.append(heading, grid)
    $('list').append(section)
  }
  $('empty').hidden = rooms.length !== 0
  $('reset').hidden = ledger.filters.floor === 'all' && ledger.filters.status === 'all'
  $('list').hidden = rooms.length === 0
}

function reveal() {
  const row = $('list').querySelector('[aria-current="true"]')
  if (!row) return
  const list = $('list')
  const box = row.getBoundingClientRect()
  if (list.scrollHeight > list.clientHeight) {
    const frame = list.getBoundingClientRect()
    if (box.top < frame.top) list.scrollTop += box.top - frame.top - 3
    if (box.bottom > frame.bottom) list.scrollTop += box.bottom - frame.bottom + 3
  } else if (innerWidth > 840 && (box.top < 0 || box.bottom > innerHeight)) {
    row.scrollIntoView({block:'nearest'})
  }
}

// Keep the v1 record order, including when a saved room has just left the filter.
function neighbor(direction) {
  const {rooms,selectedId} = ledger
  const i = rooms.findIndex(r => r.id === selectedId)
  for (let step = 1; step < rooms.length; step++) {
    const room = rooms[(i + direction * step + rooms.length) % rooms.length]
    if (matches(room)) return room
  }
}

function message(value) {
  $('message').textContent = value
  $('message').title = value
}
function warn(value) {
  $('error').hidden = !value
  $('error').textContent = value
}
function render(value = '', resetNote = true) {
  syncFilters()
  const room = selected()
  form.hidden = !room
  $('noRoom').hidden = !!room
  $('level').hidden = !room
  $('level').textContent = room?.floor || ''
  $('name').textContent = room?.name ?? '巡房紀錄'
  if (room) {
    states.value = room.status
    if (resetNote) {
      $('note').value = room.note
      $('note').scrollTop = 0
    }
    for (const [id, step] of [['prev',-1],['next',1]]) {
      const target = neighbor(step)
      $(id).disabled = !target
      $(id).title = target ? label(target) + ' · ' + target.status : '沒有其他符合條件的房間'
    }
  }
  const undoRoom = ledger.undo && ledger.rooms.find(r=>r.id === ledger.undo.id)
  $('undo').disabled = !undoRoom
  $('target').textContent = undoRoom ? label(undoRoom) : ''
  $('undo').title = undoRoom ? '將 ' + label(undoRoom) + ' 復原為' + ledger.undo.status + (ledger.undo.note ? ' · ' + ledger.undo.note : '') : '尚無可復原的修改'
  $('discard').hidden = true
  form.classList.remove('changed')
  $('next').firstElementChild.textContent = '下一間'
  const outside = room && !matches(room)
  message([value, outside ? '篩選外' : ''].filter(Boolean).join(' · '))
  warn('')
  showBoard()
  reveal()
}
function replaceWork(work, value) {
  ledger = work
  options('floor', [...new Set(ledger.rooms.map(r=>r.floor))], ledger.filters.floor, '全部樓層')
  options('filter', statuses, ledger.filters.status, '全部狀態')
  $('list').scrollTop = 0
  window.scrollTo(0,0)
  render(value)
}

// Commit all fields together before displaying success or moving away.
function persist(next, value, replace = false) {
  try {
    localStorage.setItem(key,JSON.stringify(next))
  } catch {
    syncFilters()
    warn('無法寫入裝置，請檢查儲存空間後重試。')
    return false
  }
  if (replace) replaceWork(next,value)
  else {
    const reset = next.selectedId !== ledger.selectedId || next.undo === null && ledger.undo !== null
    ledger = next
    render(value,reset)
  }
  return true
}

function dirty() {
  const room = selected()
  return !!room && (room.status !== states.value || room.note.replace(/\r\n?/g,'\n') !== $('note').value)
}
function pending() {
  const changed = dirty()
  if (changed !== form.classList.contains('changed')) {
    form.classList.toggle('changed',changed)
    $('discard').hidden = !changed
    $('next').firstElementChild.textContent = changed && !$('next').disabled ? '儲存並前進' : '下一間'
    message(changed ? '尚未儲存' : '')
    warn('')
  }
}
function canLeave() {
  if (!dirty()) return true
  syncFilters()
  message('請先儲存')
  $('save').focus({preventScroll:true})
  return false
}
function choose(room, fromBoard = false) {
  if (!room || !canLeave()) return
  if (!persist({...ledger,selectedId:room.id})) return
  if (fromBoard) {
    $('list').querySelector('[aria-current="true"]')?.focus({preventScroll:true})
  }
  if (innerWidth <= 840 && $('save').getBoundingClientRect().bottom > innerHeight) {
    $('editor').scrollIntoView({block:'nearest'})
  }
}
function filter(filters) {
  if (!canLeave()) return
  const current = selected()
  const room = current && matches(current,filters) ? current : ledger.rooms.find(r => matches(r,filters))
  persist({...ledger,filters,selectedId:room?.id ?? null})
}
$('floor').onchange = $('filter').onchange = () => filter({floor:$('floor').value, status:$('filter').value})
$('reset').onclick = () => {
  filter({floor:'all',status:'all'})
  $('floor').focus()
}
$('prev').onclick = () => choose(neighbor(-1))
$('next').onclick = () => {
  const next = neighbor(1)
  if (dirty() && next) save(next.id)
  else choose(next)
}
form.oninput = pending
$('discard').onclick = () => {
  render()
  $('note').focus()
}
form.onsubmit = event => {
  event.preventDefault()
  save(ledger.selectedId)
}
function save(selectedId) {
  const room = selected()
  let next = ledger
  if (dirty()) {
    const {id,status,note} = room
    const raw = $('note').value
    const updated = {...room,status:states.value,note:raw === note.replace(/\r\n?/g,'\n') ? note : raw}
    next = {...ledger,selectedId,undo:{id,status,note},rooms:ledger.rooms.map(r => r.id === id ? updated : r)}
  }
  const ok = persist(next, '已儲存 ' + label(room))
  if (ok && selectedId !== room.id && $('next').disabled) $('save').focus({preventScroll:true})
}

$('undo').onclick = () => {
  const undo = ledger.undo
  if (!undo || !canLeave()) return
  const rooms = ledger.rooms.map(r => r.id === undo.id ? {...r,...undo} : r)
  const room = rooms.find(r=>r.id === undo.id)
  if (persist({...ledger,rooms,selectedId:undo.id,undo:null}, '已復原 ' + label(room))) {
    form.querySelector('input:checked').focus({preventScroll:true})
  }
}
$('export').onclick = () => {
  if (!canLeave()) return
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(ledger,null,2)], {type:'application/json'}))
  link.download = 'room-ledger.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
}
$('open').onclick = () => {
  if (canLeave()) $('file').click()
}
$('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  try {
    const work = JSON.parse(await file.text())
    if (work.format !== key || !Array.isArray(work.rooms) || !work.filters ||
        !work.rooms.every(r => typeof r.floor === 'string' && typeof r.name === 'string' &&
          typeof r.id === 'string' && typeof r.note === 'string' && statuses.includes(r.status)))
      throw Error()
    if (canLeave() && persist(work, '已匯入',true)) $('message').title = '已匯入 ' + file.name
  } catch {
    warn('請選擇 room-ledger/v1 格式的 JSON 工作檔。')
  }
  event.target.value = ''
}

let ledger
let stored
try {
  stored = JSON.parse(localStorage.getItem(key))
} catch {
  stored = undefined
}
replaceWork(stored || initial)
if (stored === undefined) warn('無法讀取裝置上的巡房紀錄。')
new ResizeObserver(reveal).observe($('list'))

// When the software keyboard reduces the viewport, keep Save beside the text.
function keepEditingVisible() {
  if (document.activeElement !== $('note') || innerWidth > 840) return
  const height = window.visualViewport?.height ?? innerHeight
  if (height < 475) $('editor').scrollIntoView({block:'end'})
}
$('note').addEventListener('focus',keepEditingVisible)
window.visualViewport?.addEventListener('resize',keepEditingVisible)
