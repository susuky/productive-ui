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
  const { floor, status } = ledger.filters
  return (floor === 'all' || room.floor === floor) && (status === 'all' || room.status === status)
}

function element(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function icon(name) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const use = document.createElementNS(ns, 'use')
  svg.setAttribute('aria-hidden', 'true')
  use.setAttribute('href', '#icon-' + name)
  svg.append(use)
  return svg
}

function roomName(room) {
  return room.floor + ' ' + room.name
}

const filters = ['all', ...statuses]
for (const value of filters) {
  const button = element('button', 'segment')
  button.type = 'button'
  button.dataset.value = value
  button.setAttribute('aria-label', value === 'all' ? '全部' : value)
  if (value !== 'all') button.append(icon(statuses.indexOf(value)))
  button.append(value === 'all' ? '全部' : value, element('span', 'amount'))
  button.onclick = () => changeFilters($('floor').value, value)
  $('filter').append(button)
}

for (const [i, status] of statuses.entries()) {
  const label = element('label', 'choice')
  label.dataset.value = status
  const radio = element('input')
  radio.type = 'radio'
  radio.name = 'inspection'
  radio.value = status
  label.append(radio, icon(i), status)
  $('status').append(label)
}

function updateFilters(visible, floors) {
  const { floor, status } = ledger.filters
  $('floor').replaceChildren(new Option('全部樓層', 'all'), ...floors.map(name => new Option(name, name)))
  $('floor').value = floor
  const group = floor === 'all' ? ledger.rooms : ledger.rooms.filter(room => room.floor === floor)
  for (const button of $('filter').children) {
    const value = button.dataset.value
    const count = value === 'all' ? group.length : group.filter(room => room.status === value).length
    button.querySelector('.amount').textContent = count
    button.setAttribute('aria-description', count + ' 間')
    button.setAttribute('aria-pressed', String(status === value))
  }
  $('count').textContent = '顯示 ' + visible.length + ' / ' + ledger.rooms.length + ' 間'
}

function floorHeading(floor) {
  const group = ledger.rooms.filter(room => room.floor === floor)
  const completed = group.filter(room => room.status === '完成').length
  const heading = element('div', 'floor-head')
  const progress = element('progress')
  progress.setAttribute('aria-label', floor + ' 完成進度')
  progress.max = group.length
  progress.value = completed
  heading.append(element('h2', '', floor), progress, element('span', '', '完成 ' + completed + ' / ' + group.length))
  return heading
}

function roomButton(room) {
  const button = element('button', 'room-button')
  button.type = 'button'
  button.setAttribute('aria-label', '選取 ' + roomName(room))
  button.setAttribute('aria-pressed', String(room.id === ledger.selectedId))
  const text = element('span', 'room-text')
  text.append(element('strong', '', room.name))
  if (room.note) text.append(element('span', 'preview', room.note))
  const chip = element('span', 'chip')
  chip.dataset.value = room.status
  chip.append(icon(statuses.indexOf(room.status)), room.status)
  button.title = roomName(room) + ' · ' + room.status + (room.note ? '\n' + room.note : '')
  button.setAttribute('aria-description', room.status + ' ' + room.note)
  button.append(text, chip)
  button.onclick = () => {
    if (selected() === room) return
    const keyboard = button.matches(':focus-visible')
    afterDraft(() => {
      ledger.selectedId = room.id
      persist()
      if (keyboard) $('list').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
    })
  }
  return button
}

function renderRooms(visible, floors) {
  const groups = []
  for (const floor of floors) {
    const rooms = visible.filter(room => room.floor === floor)
    if (!rooms.length) continue
    const group = element('section', 'floor-group')
    group.setAttribute('aria-label', floor)
    const grid = element('div', 'room-grid')
    grid.append(...rooms.map(roomButton))
    group.append(floorHeading(floor), grid)
    groups.push(group)
  }
  $('empty').hidden = visible.length !== 0
  $('list').replaceChildren(...groups)
}

// Walk in the original register order, even when the current room has just left the filter.
function adjacent(direction) {
  const { rooms, selectedId } = ledger
  const start = rooms.findIndex(room => room.id === selectedId)
  for (let step = 1; step < rooms.length; ++step) {
    const room = rooms[(start + step * direction + rooms.length) % rooms.length]
    if (matches(room)) return room
  }
}

function showEditor(current) {
  $('details').hidden = !current
  $('no-room').hidden = !!current
  const feedback = current ? document.querySelector('.notes') : document.body
  if ($('message').parentElement !== feedback) feedback.append($('message'))
  if (!current) return
  $('level').textContent = current.floor
  $('name').textContent = current.name
  $('room').title = roomName(current)
  $('outside').hidden = matches(current)
  $('details').elements.inspection.value = current.status
  $('note').value = current.note
  $('note').scrollTop = 0
  $('note').setSelectionRange(0, 0)
  for (const [id, dir] of [['prev', -1], ['next', 1]]) {
    const target = adjacent(dir)
    $(id).disabled = !target
    $(id).title = (dir < 0 ? '上一間' : '下一間') + (target ? ' · ' + roomName(target) : '')
  }
  updateDraft()
}

function reveal() {
  const room = $('list').querySelector('[aria-pressed=true]')
  const panel = $('rooms')
  if (!room) {
    panel.scrollTop = 0
    return
  }
  const item = room.getBoundingClientRect()
  const rect = panel.getBoundingClientRect()
  const inset = room.closest('section').querySelector('.floor-head').offsetHeight
  if (item.top < rect.top + inset || item.bottom > rect.bottom) {
    panel.scrollTop += item.top - rect.top - Math.max(inset + 4, (rect.height - item.height) / 2)
  }
}

let noticeTimer
function notify(text) {
  clearTimeout(noticeTimer)
  $('message').textContent = text || ''
  if (text) noticeTimer = setTimeout(() => { $('message').textContent = '' }, 2600)
}

function render(message) {
  const visible = ledger.rooms.filter(matches)
  const floors = [...new Set(ledger.rooms.map(room => room.floor))]
  updateFilters(visible, floors)
  renderRooms(visible, floors)
  showEditor(selected())
  $('undo').disabled = !ledger.undo
  const last = ledger.undo && ledger.rooms.find(room => room.id === ledger.undo.id)
  $('undo').title = last ? '復原 ' + roomName(last) : '沒有可復原的修改'
  notify(message)
  reveal()
}

function persist(message) {
  localStorage.setItem(key, JSON.stringify(ledger))
  render(message)
}

function changeFilters(floor, status) {
  $('floor').value = ledger.filters.floor
  afterDraft(() => {
    ledger.filters = {floor, status}
    if (!selected() || !matches(selected())) ledger.selectedId = ledger.rooms.find(matches)?.id ?? null
    persist()
  })
}

function draft() {
  return { status: $('details').elements.inspection.value, note: $('note').value }
}

function dirty() {
  const room = selected()
  const edit = draft()
  return room && (room.status !== edit.status || room.note.replace(/\r\n?/g, '\n') !== edit.note)
}

function updateDraft() {
  const changed = !!dirty()
  if (changed) notify('')
  $('dirty').hidden = !changed
  $('next').firstElementChild.textContent = changed && !$('next').disabled ? '儲存並下一間' : '下一間'
}

function save() {
  const room = selected()
  const { id, status, note } = room
  if (dirty()) {
    ledger.undo = { id, status, note }
    const edit = draft()
    room.status = edit.status
    if (note.replace(/\r\n?/g, '\n') !== edit.note) room.note = edit.note
  }
  persist('已儲存 ' + roomName(room))
}

function afterDraft(action, canSave = true) {
  if (!dirty()) return action()
  const dialog = $('question')
  $('prompt').textContent = roomName(selected()) + ' 有尚未儲存的修改'
  $('keep').hidden = !canSave
  $('cancel').onclick = () => dialog.close()
  $('keep').onclick = () => {
    dialog.close()
    save()
    action()
  }
  $('discard').onclick = () => {
    dialog.close()
    showEditor(selected())
    action()
  }
  dialog.showModal()
}

$('floor').onchange = event => changeFilters(event.target.value, ledger.filters.status)
$('clear').onclick = () => changeFilters('all', 'all')
$('details').oninput = updateDraft
$('details').onsubmit = event => {
  event.preventDefault()
  save()
}

$('prev').onclick = () => afterDraft(() => {
  ledger.selectedId = adjacent(-1).id
  persist()
})
$('next').onclick = () => {
  const previous = selected()
  const changed = dirty()
  if (changed) save()
  ledger.selectedId = adjacent(1).id
  persist(changed ? '已儲存 ' + roomName(previous) : '')
}

$('undo').onclick = () => afterDraft(() => {
  const room = ledger.rooms.find(item => item.id === ledger.undo.id)
  Object.assign(room, ledger.undo)
  ledger.selectedId = room.id
  ledger.undo = null
  persist('已復原 ' + roomName(room))
}, false)

$('export').onclick = () => afterDraft(() => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(ledger, null, 2)], {type: 'application/json'}))
  link.download = 'room-ledger.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
})

$('open').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  try {
    const work = JSON.parse(await file.text())
    if (work.format !== key || !Array.isArray(work.rooms) || !work.filters) throw new Error()
    afterDraft(() => {
      ledger = work
      persist('已匯入 ' + work.rooms.length + ' 間')
    }, false)
  } catch {
    notify('請選擇巡房工作檔（JSON）')
  }
}
window.addEventListener('resize', reveal)
render()
