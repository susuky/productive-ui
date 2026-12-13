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

const statusIcons = { '待檢': 'pending', '待修': 'repair', '完成': 'done' }
const compact = window.matchMedia('(max-width: 759px)')
const fileInput = $('file')

function options(id, items, value, allLabel) {
  $(id).replaceChildren(new Option(allLabel, 'all'), ...items.map(v => new Option(v, v)))
  $(id).value = value
}

function element(tag, cls, text) {
  const node = document.createElement(tag)
  node.className = cls
  if (text !== undefined) node.textContent = text
  return node
}

function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#' + id)
  svg.setAttribute('aria-hidden', 'true')
  svg.append(use)
  return svg
}

function roomLabel(room) {
  return room.floor + ' ' + room.name
}

function roomButton(room) {
  const pick = element('button', 'room')
  pick.type = 'button'
  pick.setAttribute('aria-label', '選取 ' + roomLabel(room))
  pick.setAttribute('aria-pressed', String(ledger.selectedId === room.id))
  pick.setAttribute('aria-description', [room.status, room.note].filter(Boolean).join('，'))
  pick.title = [roomLabel(room), room.status, room.note].filter(Boolean).join(' · ')
  const state = element('span', 'state ' + statusIcons[room.status])
  state.append(icon(statusIcons[room.status]), room.status)
  pick.append(element('span', 'room-name', room.name), element('span', 'room-note', room.note), state)
  pick.onclick = () => {
    if (ledger.selectedId === room.id || !leaveRoom()) return
    ledger.selectedId = room.id
    persist()
    if (!compact.matches) $('list').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
  }
  return pick
}

function floorSection(floor, rooms) {
  const section = element('section', 'floor')
  const heading = element('div', 'floor-heading')
  const title = element('h3', '', floor)
  title.prepend(icon('levels'))
  heading.append(title)
  const done = rooms.filter(room => room.status === '完成').length
  if (ledger.filters.status === 'all') {
    const track = element('span', 'track')
    const fill = element('span', 'fill')
    fill.style.width = 100 * done / rooms.length + '%'
    track.append(fill)
    heading.append(track, element('span', 'total', '完成 ' + done + ' / ' + rooms.length))
  } else {
    heading.append(element('span', 'total', ledger.filters.status + ' ' + rooms.length + ' 間'))
  }
  const grid = element('div', 'rooms')
  grid.append(...rooms.map(roomButton))
  section.append(heading, grid)
  return section
}

function drawBoard() {
  const visible = ledger.rooms.filter(matches)
  options('floor', [...new Set(ledger.rooms.map(room => room.floor))], ledger.filters.floor, '全部樓層')
  options('filter', statuses, ledger.filters.status, '全部狀態')
  $('count').textContent = visible.length + ' / ' + ledger.rooms.length
  $('empty').hidden = visible.length !== 0
  $('reset').hidden = ledger.filters.floor === 'all' && ledger.filters.status === 'all'
  const groups = new Map()
  for (const room of visible) {
    if (!groups.has(room.floor)) groups.set(room.floor, [])
    groups.get(room.floor).push(room)
  }
  $('list').replaceChildren(...Array.from(groups, ([f, rooms]) => floorSection(f, rooms)))
}

function showPosition() {
  const target = $('list').querySelector('[aria-pressed=true]')
  if (!target) return
  // Move just the room register. The active form stays under the user's thumb.
  const windowBox = $('board').getBoundingClientRect()
  const box = target.getBoundingClientRect()
  const section = target.closest('.floor')
  const group = section.getBoundingClientRect()
  const heading = section.querySelector('.floor-heading').offsetHeight
  if (box.bottom > windowBox.bottom || box.top < windowBox.top + heading) {
    const top = group.height <= windowBox.height ? group.top : box.top - heading
    $('board').scrollTop += top - windowBox.top
  }
}

function neighbour(step) {
  const start = ledger.rooms.findIndex(room => room.id === ledger.selectedId)
  const n = ledger.rooms.length
  for (let distance = 1; distance < n; distance++) {
    const room = ledger.rooms[(start + n + step * distance) % n]
    if (matches(room)) return room
  }
}

function render(message = '') {
  $('notice').hidden = true
  drawBoard()
  const current = selected()
  $('details').hidden = !current
  $('no-room').hidden = !!current
  if (current) {
    $('level').textContent = current.floor
    $('name').textContent = current.name
    $('room').classList.toggle('long', current.name.length > 4 || current.floor.length > 3)
    $('details').elements.status.value = current.status
    $('note').value = current.note
    $('note').scrollTop = 0
    for (const [button, direction] of [['prev', -1], ['next', 1]]) {
      const to = neighbour(direction)
      $(button).disabled = !to
      $(button).title = to ? (direction === 1 ? '下一間 ' : '上一間 ') + roomLabel(to) : '篩選範圍內沒有其他房間'
    }
    $('next-label').textContent = '下一間'
    $('message').textContent = message
    $('message').classList.remove('dirty')
  } else if (message) {
    showNotice(message)
  }
  $('undo').disabled = !ledger.undo
  const target = ledger.undo && ledger.rooms.find(r => r.id === ledger.undo.id)
  $('undo').title = target ? '復原 ' + roomLabel(target) + ' 的上一次修改' : '沒有可復原的修改'
  showPosition()
  if (compact.matches && window.scrollY > 0) window.scrollTo(0, 0)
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
  $('board').scrollTop = 0
  persist()
}

$('floor').onchange = $('filter').onchange = () => changeFilters($('floor').value, $('filter').value)
$('reset').onclick = () => changeFilters('all', 'all')

function noteText(room) {
  // Browsers expose CRLF as LF. Keep original line endings on status-only edits.
  return $('note').value === room.note.replace(/\r\n?/g, '\n') ? room.note : $('note').value
}

function dirty() {
  const current = selected()
  return current && (current.status !== $('details').elements.status.value || current.note !== noteText(current))
}

function leaveRoom() {
  return !dirty() || confirm(roomLabel(selected()) + ' 尚未儲存，要捨棄這次修改嗎？')
}

$('details').oninput = () => {
  const changed = dirty()
  $('message').textContent = changed ? '尚未儲存' : ''
  $('message').classList.toggle('dirty', changed)
  $('next-label').textContent = changed && !$('next').disabled ? '儲存並下一間' : '下一間'
}

function saveChange() {
  const room = selected()
  if (dirty()) {
    const {id, status, note} = room
    ledger.undo = {id, status, note}
    room.status = $('details').elements.status.value
    room.note = noteText(room)
  }
  return '已儲存 ' + roomLabel(room)
}

$('details').onsubmit = event => {
  event.preventDefault()
  persist(saveChange())
}

$('prev').onclick = () => {
  if (!leaveRoom()) return
  ledger.selectedId = neighbour(-1).id
  persist()
}

$('next').onclick = () => {
  const to = neighbour(1)
  const message = dirty() ? saveChange() : ''
  ledger.selectedId = to.id
  persist(message)
}

$('undo').onclick = () => {
  if (!leaveRoom()) return
  const room = ledger.rooms.find(item => item.id === ledger.undo.id)
  Object.assign(room, ledger.undo)
  ledger.selectedId = room.id
  ledger.undo = null
  persist('已復原 ' + roomLabel(room))
}

$('export').onclick = () => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(ledger, null, 2)], {type: 'application/json'}))
  link.download = 'room-ledger.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

let noticeTimer
function showNotice(text) {
  $('notice').textContent = text
  $('notice').hidden = false
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { $('notice').hidden = true }, 3800)
}

$('open').onclick = () => fileInput.click()
fileInput.onchange = async () => {
  const file = fileInput.files[0]
  if (!file) return
  fileInput.value = ''
  let work
  try {
    work = JSON.parse(await file.text())
  } catch {
    return showNotice('無法讀取檔案，請選擇巡房 JSON 工作檔')
  }
  if (work?.format !== key || !Array.isArray(work.rooms) || !work.filters ||
      work.rooms.some(r => !r || !statuses.includes(r.status) ||
        ['id','floor','name','note'].some(k => typeof r[k] !== 'string')) ||
      (work.undo && !work.rooms.some(room => room.id === work.undo.id))) {
    return showNotice('請選擇 room-ledger/v1 巡房工作檔')
  }
  if (!leaveRoom()) return
  ledger = work
  $('board').scrollTop = 0
  persist('已匯入工作檔')
  window.scrollTo(0, 0)
}

render()
