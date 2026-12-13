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
const tones = { 待檢: 'pending', 待修: 'repair', 完成: 'done' }
const drafts = new Map()
const tileById = new Map()
const phone = matchMedia('(max-width: 880px)')
const identity = room => room.floor + ' ' + room.name
const radio = $('details').elements.namedItem('status')
let ledger = initial

function matches(room, filters = ledger.filters) {
  return (filters.floor === 'all' || room.floor === filters.floor) &&
    (filters.status === 'all' || room.status === filters.status)
}

function selected() {
  return ledger.rooms.find(room => room.id === ledger.selectedId)
}

function options(id, items, value, allLabel) {
  const choices = [new Option(allLabel, 'all'), ...items.map(item => new Option(item, item))]
  $(id).replaceChildren(...choices)
  $(id).value = value
}

function announce(text, error = false) {
  $('message').textContent = text
  $('message').classList.toggle('error', error)
}

function showFilters() {
  const floors = new Set(ledger.rooms.map(room => room.floor))
  options('floor', [...floors], ledger.filters.floor, '全部樓層')
  options('filter', statuses, ledger.filters.status, '全部狀態')
}

function showDraft(room) {
  const tile = tileById.get(room.id)
  const dirty = drafts.has(room.id)
  if (tile) {
    tile.toggleAttribute('data-draft', dirty)
    tile.querySelector('.preview').textContent = dirty ? '未儲存' : room.note
  }
  if (room.id === ledger.selectedId) {
    $('draft').textContent = dirty ? '未儲存' : matches(room) ? '' : '已移出篩選結果'
  }
}

function makeTile(room) {
  const tile = $('tile').content.firstElementChild.cloneNode(true)
  tileById.set(room.id, tile)
  tile.setAttribute('aria-pressed', String(ledger.selectedId === room.id))
  tile.querySelector('.level').textContent = room.floor
  tile.querySelector('strong').textContent = room.name
  const badge = tile.querySelector('.state')
  badge.classList.add(tones[room.status])
  badge.querySelector('use').setAttribute('href', '#' + tones[room.status] + '-icon')
  badge.querySelector('span').textContent = room.status
  tile.onclick = () => choose(room)
  showDraft(room)
  return tile
}

function showList() {
  const groups = new Map()
  const list = $('list')
  const keyboardId = [...tileById].find(([, tile]) => tile === document.activeElement)?.[0]
  list.replaceChildren()
  tileById.clear()
  for (const room of ledger.rooms) {
    if (!matches(room)) continue
    if (!groups.has(room.floor)) groups.set(room.floor, [])
    groups.get(room.floor).push(room)
  }
  for (const [floor, rooms] of groups) {
    const section = document.createElement('section')
    section.className = 'floor'
    const heading = document.createElement('h2')
    const progress = document.createElement('span')
    const done = rooms.filter(room => room.status === '完成').length
    progress.textContent = ledger.filters.status === 'all' ? done + ' / ' + rooms.length + ' 間完成' : rooms.length + ' 間' + ledger.filters.status
    heading.append(floor, progress)
    section.append(heading, ...rooms.map(makeTile))
    list.append(section)
  }
  const count = document.createElement('b')
  count.textContent = tileById.size
  $('count').replaceChildren(count, ' / ' + ledger.rooms.length + ' 間')
  $('empty').hidden = tileById.size !== 0
  $('empty').classList.toggle('compact', !!selected())
  $('emptyText').textContent = ledger.rooms.length ? '沒有符合條件的房間' : '工作檔中沒有房間'
  $('reset').hidden = !ledger.rooms.length
  $('selectRoom').hidden = !!selected() || !tileById.size
  tileById.get(keyboardId)?.focus({preventScroll:true})
}

// Only move the room strip. The editor and the overall page keep their positions.
function revealSelection() {
  if (!phone.matches) return
  const tile = tileById.get(ledger.selectedId)
  if (!tile) return
  const list = $('list')
  const bounds = list.getBoundingClientRect()
  const rect = tile.getBoundingClientRect()
  if (rect.left < bounds.left + 5 || rect.right > bounds.right - 5) {
    list.scrollLeft += rect.left - bounds.left - (bounds.width - rect.width) / 2
  }
}

function adjacent(step) {
  const rooms = ledger.rooms
  const start = rooms.indexOf(selected())
  for (let i = 1; i < rooms.length; i++) {
    const candidate = rooms[(start + step * i + rooms.length) % rooms.length]
    if (matches(candidate)) return candidate
  }
}

function showDetails() {
  const room = selected()
  $('details').hidden = !room
  if (!room) return
  $('where').textContent = room.floor
  $('name').textContent = room.name
  const edit = drafts.get(room.id) || room
  radio.value = edit.status
  if ($('note').value !== edit.note) $('note').value = edit.note
  showDraft(room)
  for (const [id, step, label] of [['previous', -1, '上一間'], ['next', 1, '下一間']]) {
    const target = adjacent(step)
    $(id).disabled = !target
    $(id).title = target ? label + ' ' + identity(target) : '沒有其他符合篩選的房間'
    $(id).onclick = () => choose(target)
  }
}

function render(message = '') {
  showFilters()
  showList()
  showDetails()
  const prior = ledger.undo && ledger.rooms.find(room => room.id === ledger.undo.id)
  $('undo').disabled = !prior
  $('undoRoom').textContent = prior ? identity(prior) : ''
  $('undo').title = prior ? '復原 ' + identity(prior) + ' 的上一次修改' : '沒有可復原的修改'
  revealSelection()
  announce(message)
}

function persist(next, message, afterSave) {
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    showFilters()
    announce('無法寫入裝置，請檢查儲存空間後重試。', true)
    return false
  }
  ledger = next
  afterSave?.()
  render(message)
  return true
}

function choose(room) {
  if (!room || room.id === ledger.selectedId) return
  if (persist({...ledger, selectedId: room.id})) $('note').scrollTop = 0
}

function filterRooms(floor, status) {
  const filters = {floor, status}
  const current = selected()
  const room = current && matches(current, filters) ? current : ledger.rooms.find(room => matches(room, filters))
  persist({...ledger, filters, selectedId: room?.id ?? null})
}

$('floor').onchange = $('filter').onchange = () => filterRooms($('floor').value, $('filter').value)
$('reset').onclick = () => filterRooms('all', 'all')

function fields(room) {
  const text = $('note').value
  // Native textareas normalize CRLF. Leave the original note intact on a status-only edit.
  const note = text === room.note.replace(/\r\n?/g, '\n') ? room.note : text
  return {status: radio.value, note}
}

$('details').oninput = () => {
  const room = selected()
  const edit = fields(room)
  if (edit.status === room.status && edit.note === room.note) drafts.delete(room.id)
  else drafts.set(room.id, edit)
  showDraft(room)
  announce('')
}

$('details').onsubmit = event => {
  event.preventDefault()
  const room = selected()
  const {id, status, note} = room
  const edit = fields(room)
  const changed = edit.status !== status || edit.note !== note
  const next = changed ? {
    ...ledger,
    rooms: ledger.rooms.map(item => item.id === id ? {...room,...edit} : item),
    undo: {id, status, note}
  } : ledger
  persist(next, '已儲存 ' + identity(room) + ' 至本機', () => drafts.delete(id))
}

$('undo').onclick = () => {
  const prior = ledger.undo
  const rooms = ledger.rooms.map(room => room.id === prior.id ? {...room, ...prior} : room)
  const room = rooms.find(item => item.id === prior.id)
  persist({...ledger, rooms, selectedId: room.id, undo: null}, '已復原 ' + identity(room), () => drafts.delete(room.id))
}

$('export').onclick = () => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(ledger, null, 2)], {type: 'application/json'}))
  link.download = 'room-ledger.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  announce('已匯出全部 ' + ledger.rooms.length + ' 間的' + (drafts.size ? '已儲存' : '') + '紀錄')
}

$('open').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  try {
    const work = JSON.parse(await file.text())
    if (work.format !== key || !Array.isArray(work.rooms) || !work.filters ||
      work.rooms.some(room => !statuses.includes(room.status) || typeof room.note !== 'string')) throw Error()
    if (drafts.size && !confirm('匯入將取代目前的紀錄與未儲存的修改。要繼續嗎？')) return
    if (persist(work, '已匯入 ' + work.rooms.length + ' 間房間', () => drafts.clear())) {
      $('note').scrollTop = 0
      window.scrollTo(0, 0)
    }
  } catch {
    announce('無法匯入，請選擇巡房工作檔。', true)
  } finally {
    event.target.value = ''
  }
}

new ResizeObserver(revealSelection).observe($('list'))
phone.addEventListener('change', revealSelection)
try {
  ledger = JSON.parse(localStorage.getItem(key)) || initial
  render()
} catch {
  render('無法讀取裝置紀錄，請匯入巡房工作檔。')
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./offline.js').catch(() => {
    announce('離線快取未啟用，請保留目前頁面。', true)
  })
}

// Keep the room, note and save controls together when the keyboard reduces the viewport.
function showEditorWhileTyping() {
  if (document.activeElement === $('note') && phone.matches && innerHeight < 460) {
    $('details').scrollIntoView({block: innerHeight < 285 ? 'end' : 'start'})
  }
}
$('note').addEventListener('focus', showEditorWhileTyping)
window.addEventListener('resize', showEditorWhileTyping)
