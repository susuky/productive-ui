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
let ledger = JSON.parse(localStorage.getItem(key)) || initial
const selected = () => ledger.rooms.find(room => room.id === ledger.selectedId)
function matches(room) {
  const {floor, status} = ledger.filters
  return (floor === 'all' || room.floor === floor) && (status === 'all' || room.status === status)
}

const form = $('details')
const statusInputs = form.elements.namedItem('status')
const list = $('list')
const mobile = matchMedia('(max-width: 879px)')
let shownNote = ''

function part(tag, className, text) {
  const element = document.createElement(tag)
  element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

function options(id, items, value, allLabel) {
  $(id).replaceChildren(new Option(allLabel, 'all'), ...items.map(v => new Option(v, v)))
  $(id).value = value
}

function indicator(status, count) {
  const index = statuses.indexOf(status)
  const badge = part('span', 'badge s' + index)
  badge.append(document.querySelector('.choices .s' + index + ' svg').cloneNode(true), status)
  if (count !== undefined) badge.append(part('b', '', count))
  return badge
}

function roomLabel(room) {
  return room.floor + ' ' + room.name
}

function roomButton(room) {
  const button = part('button', 'row')
  button.setAttribute('aria-label', '選取 ' + roomLabel(room))
  button.setAttribute('aria-pressed', String(ledger.selectedId === room.id))
  const info = part('span', 'info')
  info.append(part('strong', 'name', room.name))
  if (room.note) info.append(part('span', 'snippet', room.note))
  button.append(part('span', 'row-floor', room.floor), info, indicator(room.status))
  button.onclick = () => {
    if (room === selected() || !leaveRoom()) return
    ledger.selectedId = room.id
    persist()
    list.querySelector('[aria-pressed="true"]').focus({preventScroll: true})
  }
  return button
}

function revealRoom() {
  if (!mobile.matches || list.hidden) return
  // Fit whole rows between the filters and the editor on compact screens.
  const bounds = list.getBoundingClientRect()
  const rows = Math.max(1, Math.floor(bounds.height / 56))
  const height = bounds.height / rows
  list.style.setProperty('--row-size', height + 'px')
  const active = list.querySelector('[aria-pressed="true"]')
  if (!active) return
  const item = active.getBoundingClientRect()
  if (item.bottom > bounds.bottom + 1 || item.top < bounds.top - 1) {
    list.scrollTop += item.top - bounds.top - Math.floor((rows - 1) / 2) * height
  }
}

function renderList(visible) {
  const groups = new Map()
  for (const room of visible) {
    if (!groups.has(room.floor)) groups.set(room.floor, [])
    groups.get(room.floor).push(room)
  }
  const panels = []
  for (const [floor, rooms] of groups) {
    const panel = part('section', 'floor-panel')
    const title = part('h3', '', floor)
    title.append(part('span', '', rooms.length + ' 間'))
    panel.append(title, ...rooms.map(roomButton))
    panels.push(panel)
  }
  const position = list.scrollTop
  list.replaceChildren(...panels)
  list.scrollTop = position
  list.hidden = !visible.length
  $('empty').hidden = !!visible.length
  $('count').textContent = visible.length + ' / ' + ledger.rooms.length + ' 間'
}

// Move in register order. A just-saved room may itself be outside the filters.
function neighbor(step) {
  const {rooms, selectedId} = ledger
  const start = rooms.findIndex(room => room.id === selectedId)
  for (let i = 1; i < rooms.length; i++) {
    const candidate = rooms[(start + step * i + rooms.length) % rooms.length]
    if (matches(candidate)) return candidate
  }
}

function hasChanges() {
  const current = selected()
  return current && (statusInputs.value !== current.status || $('note').value !== shownNote)
}

function leaveRoom() {
  return !hasChanges() || confirm(roomLabel(selected()) + ' 有未儲存的修改，確定要捨棄嗎？')
}

function feedback(text) {
  const outside = selected() && !matches(selected())
  const message = [text, outside ? '篩選外' : ''].filter(Boolean).join(' · ')
  if ($('message').textContent !== message) $('message').textContent = message
}

function render(message = '') {
  const floors = new Set(ledger.rooms.map(room => room.floor))
  options('floor', [...floors], ledger.filters.floor, '全部樓層')
  options('filter', statuses, ledger.filters.status, '全部狀態')
  $('totals').replaceChildren(...statuses.map(status =>
    indicator(status, ledger.rooms.filter(room => room.status === status).length)))
  renderList(ledger.rooms.filter(matches))

  const current = selected()
  form.hidden = !current
  $('room').replaceChildren()
  if (current) {
    $('room').append(part('span', 'floor-tag', current.floor), ' ', part('span', 'place', current.name))
    statusInputs.value = current.status
    $('note').value = current.note
    shownNote = $('note').value
    $('note').scrollTop = 0
    for (const [id, direction] of [['prev', -1], ['next', 1]]) {
      const target = neighbor(direction)
      $(id).disabled = !target
      $(id).title = target ? roomLabel(target) : '沒有其他符合條件的房間'
    }
    $('next').querySelector('span').textContent = '下一間'
  }
  const undoRoom = ledger.undo && ledger.rooms.find(room => room.id === ledger.undo.id)
  $('undo').disabled = !undoRoom
  $('undo').title = undoRoom ? '復原 ' + roomLabel(undoRoom) : '尚無修改'
  feedback(message)
  revealRoom()
}

function persist(message) {
  localStorage.setItem(key, JSON.stringify(ledger))
  render(message)
}

function changeFilters(floor, status) {
  if (!leaveRoom()) {
    $('floor').value = ledger.filters.floor
    $('filter').value = ledger.filters.status
    return
  }
  ledger.filters = {floor, status}
  if (!selected() || !matches(selected())) ledger.selectedId = ledger.rooms.find(matches)?.id ?? null
  list.scrollTop = 0
  persist()
}

$('floor').onchange = $('filter').onchange = () => changeFilters($('floor').value, $('filter').value)
$('clear').onclick = () => changeFilters('all', 'all')

form.oninput = () => {
  const changed = hasChanges()
  feedback(changed ? '未儲存' : '')
  $('next').querySelector('span').textContent = changed && !$('next').disabled ? '儲存＋下一間' : '下一間'
}

function save() {
  const room = selected()
  if (hasChanges()) {
    const {id, status, note} = room
    ledger.undo = {id, status, note}
    room.status = statusInputs.value
    if ($('note').value !== shownNote) room.note = $('note').value
  }
}

form.onsubmit = event => {
  event.preventDefault()
  save()
  persist('已儲存')
}

$('next').onclick = () => {
  const next = neighbor(1)
  const message = hasChanges() ? '已儲存 ' + roomLabel(selected()) : ''
  save()
  ledger.selectedId = next.id
  persist(message)
}

$('prev').onclick = () => {
  if (!leaveRoom()) return
  ledger.selectedId = neighbor(-1).id
  persist()
}

$('undo').onclick = () => {
  if (!leaveRoom()) return
  const room = ledger.rooms.find(item => item.id === ledger.undo.id)
  Object.assign(room, ledger.undo)
  ledger.selectedId = room.id
  ledger.undo = null
  persist('已復原')
}

$('export').onclick = () => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(ledger, null, 2)], {type: 'application/json'}))
  link.download = 'room-ledger.json'
  link.click()
  feedback(hasChanges() ? '已匯出上次儲存內容' : '已匯出')
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

$('open').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  try {
    const work = JSON.parse(await file.text())
    if (work.format !== key || !Array.isArray(work.rooms) || !work.filters) throw new Error('請選擇巡房工作檔')
    if (!leaveRoom()) return
    list.scrollTop = 0
    ledger = work
    persist('已匯入')
  } catch (error) {
    feedback('請選擇巡房工作檔')
  } finally {
    event.target.value = ''
  }
}
render()
// Keep the actions within reach when the on-screen keyboard shrinks the viewport.
// The editor stays in the same layout during blur, so the tap still lands.
function fitEditor() {
  if (mobile.matches && document.activeElement === $('note') && innerHeight < document.body.scrollHeight) {
    form.scrollIntoView({block: 'end'})
  }
}
$('note').addEventListener('focus', fitEditor)
window.addEventListener('resize', () => {
  revealRoom()
  fitEditor()
})
