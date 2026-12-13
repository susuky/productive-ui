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

const icons = ['wait', 'fix', 'done']
const compact = window.matchMedia('(max-width: 819px), (max-width: 979px) and (max-height: 535px)')
const picker = $('picker')
let displayedNote = ''

function element(tag, className, text) {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (text != null) el.textContent = text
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

for (const [i, status] of statuses.entries()) {
  const label = element('label', icons[i])
  const input = element('input')
  input.type = 'radio'
  input.name = 'status'
  input.value = status
  label.append(input, icon(icons[i]), status)
  $('status').append(label)
}

function options(id, items, value, all) {
  $(id).replaceChildren(new Option(all, 'all'), ...items.map(v => new Option(v, v)))
  $(id).value = value
}

function roomLabel(room) {
  return room.floor + ' ' + room.name
}

function roomButton(room) {
  const i = statuses.indexOf(room.status)
  const pick = element('button', 'tile')
  pick.type = 'button'
  pick.setAttribute('aria-label', '選取 ' + roomLabel(room))
  pick.setAttribute('aria-pressed', String(ledger.selectedId === room.id))
  pick.title = [roomLabel(room), room.status, room.note].filter(Boolean).join(' · ')
  const name = element('span', 'number', room.name)
  if (ledger.rooms.some(other => other.name === room.name && other.floor !== room.floor)) {
    name.prepend(element('span', 'qualifier', room.floor + ' '))
  }
  if (room.name === '交誼廳') name.prepend(icon('sofa'))
  const badge = element('span', 'badge ' + icons[i], room.status)
  badge.prepend(icon(icons[i]))
  const note = element('span', 'preview', room.note)
  pick.append(name, badge, note)
  pick.onclick = () => {
    const focused = document.activeElement === pick && !picker.open
    if (picker.open) picker.close()
    selectRoom(room)
    if (focused) $('list').querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  return pick
}

function drawRegister(visible) {
  const floors = new Map()
  for (const room of visible) {
    if (!floors.has(room.floor)) floors.set(room.floor, [])
    floors.get(room.floor).push(room)
  }
  $('list').replaceChildren()
  for (const [floor, rooms] of floors) {
    const group = element('section', 'floor')
    const heading = element('div', 'floorHead')
    const onFloor = ledger.rooms.filter(room => room.floor === floor)
    const done = onFloor.filter(room => room.status === '完成').length
    const progress = element('progress')
    progress.max = onFloor.length
    progress.value = done
    progress.setAttribute('aria-label', floor + ' 已完成')
    heading.append(element('h3', '', floor), element('span', 'rule'), progress,
      element('span', 'fraction', '已完成 ' + done + ' / ' + onFloor.length))
    const grid = element('div', 'grid')
    grid.append(...rooms.map(roomButton))
    group.append(heading, grid)
    $('list').append(group)
  }
  $('count').textContent = $('sheetCount').textContent = visible.length + ' / ' + ledger.rooms.length + ' 間'
  $('empty').hidden = visible.length !== 0
}

// Walk in file order, including when the open room has just left the filter.
function neighbor(direction) {
  const rooms = ledger.rooms
  const start = rooms.indexOf(selected())
  for (let step = 1; step < rooms.length; step++) {
    const room = rooms[(start + direction * step + rooms.length) % rooms.length]
    if (matches(room)) return room
  }
}

function setDestination(button, room) {
  button.disabled = !room
  button.querySelector('small').textContent = room ? roomLabel(room) : ''
  if (room) button.title = roomLabel(room)
  else button.removeAttribute('title')
  button.onclick = () => selectRoom(room)
}

function showMessage(text) {
  $('message').textContent = text
  $('dirty').hidden = true
}

function render(message = '') {
  const visible = ledger.rooms.filter(matches)
  const current = selected()
  options('floor', [...new Set(ledger.rooms.map(room => room.floor))], ledger.filters.floor, '全部樓層')
  options('filter', statuses, ledger.filters.status, '全部狀態')
  drawRegister(visible)
  $('details').hidden = !current
  $('undo').disabled = !ledger.undo
  $('undo').title = ledger.undo ? '復原 ' + roomLabel(ledger.rooms.find(r => r.id === ledger.undo.id)) : ''
  document.body.classList.toggle('unselected', !current)
  if (current) {
    $('level').textContent = current.floor
    $('name').textContent = current.name
    $('name').classList.toggle('letters', !/^[0-9]{1,4}$/.test(current.name))
    $('details').elements.status.value = current.status
    $('note').value = current.note
    displayedNote = $('note').value
    $('note').scrollTop = 0
    const next = neighbor(1)
    setDestination($('prev'), neighbor(-1))
    setDestination($('next'), next)
    $('advance').hidden = !next
    const index = visible.indexOf(current)
    $('position').textContent = index < 0 ? '篩選外' : (index + 1) + ' / ' + visible.length
    document.querySelector('.caption').append($('message'))
  } else {
    $('register').prepend($('message'))
  }
  showMessage(message)
}

function persist(message) {
  localStorage.setItem(key, JSON.stringify(ledger))
  render(message)
}

function selectRoom(room) {
  if (!room) return
  ledger.selectedId = room.id
  persist()
  if (compact.matches) window.scrollTo(0, 0)
}

function changeFilter() {
  ledger.filters = {floor: $('floor').value, status: $('filter').value}
  if (!selected() || !matches(selected())) ledger.selectedId = ledger.rooms.find(matches)?.id ?? null
  persist()
}
$('floor').onchange = $('filter').onchange = changeFilter
$('clear').onclick = () => {
  $('floor').value = $('filter').value = 'all'
  changeFilter()
}

$('choose').onclick = () => {
  picker.append($('register'))
  picker.showModal()
  $('register').querySelector('[aria-pressed=true]')?.scrollIntoView({block: 'nearest'})
}
$('close').onclick = () => picker.close()
picker.onclose = () => $('dock').append($('register'))
picker.onclick = event => {
  if (event.target === picker && event.clientY < picker.getBoundingClientRect().top) picker.close()
}
compact.onchange = () => {
  if (!compact.matches && picker.open) picker.close()
}

function fitEditor() {
  if (compact.matches && document.activeElement === $('note') && $('save').getBoundingClientRect().bottom > window.innerHeight) {
    $('details').scrollIntoView({block: 'start'})
  }
}
window.addEventListener('resize', fitEditor)
$('note').addEventListener('focus', fitEditor)

$('details').oninput = () => {
  const room = selected()
  $('message').textContent = ''
  $('dirty').hidden = room.status === $('details').elements.status.value && displayedNote === $('note').value
}

$('details').onsubmit = event => {
  event.preventDefault()
  const room = selected()
  const next = event.submitter === $('advance') && neighbor(1)
  const {id, status, note} = room
  const newStatus = $('details').elements.status.value
  if (status !== newStatus || displayedNote !== $('note').value) {
    ledger.undo = {id, status, note}
    room.status = newStatus
    if (displayedNote !== $('note').value) room.note = $('note').value
  }
  if (next) ledger.selectedId = next.id
  persist('已儲存 ' + roomLabel(room))
  if (compact.matches) window.scrollTo(0, 0)
}

$('undo').onclick = () => {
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

$('open').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  try {
    const work = JSON.parse(await file.text())
    if (work.format !== key || !Array.isArray(work.rooms) || !work.filters) throw new Error()
    ledger = work
    persist('已匯入 ' + ledger.rooms.length + ' 間')
    window.scrollTo(0, 0)
  } catch {
    showMessage('請選擇巡房工作檔')
  }
  event.target.value = ''
}
render()
