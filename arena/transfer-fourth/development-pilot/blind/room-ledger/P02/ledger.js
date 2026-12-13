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
const identity = room => room.floor + ' ' + room.name
const radio = () => $('details').elements.status
const statusStyles = {
  '待檢': ['waiting', 'clock'],
  '待修': ['repair', 'repair'],
  '完成': ['done', 'check']
}

function matches(room, {floor, status} = ledger.filters) {
  return (floor === 'all' || room.floor === floor) && (status === 'all' || room.status === status)
}

function span(text, cls) {
  const node = document.createElement('span')
  node.className = cls
  node.textContent = text
  return node
}

function icon(name) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const use = document.createElementNS(ns, 'use')
  use.setAttribute('href', '#' + name)
  svg.setAttribute('aria-hidden', 'true')
  svg.append(use)
  return svg
}

function options(id, items, all, value) {
  $(id).replaceChildren(new Option(all, 'all'), ...items.map(v => new Option(v, v)))
  $(id).value = value
}

function roomButton(room, sharedName) {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'door'
  if (sharedName) btn.classList.add('shared')
  btn.setAttribute('aria-label', ['選取', identity(room), room.status, room.note].filter(Boolean).join(' '))
  btn.setAttribute('aria-current', String(ledger.selectedId === room.id))
  btn.dataset.room = room.id
  const [style, iconName] = statusStyles[room.status]
  const status = span(room.status, 'badge ' + style)
  status.prepend(icon(iconName))
  const preview = span('', 'preview')
  if (room.note) preview.append(icon('note-mark'), span(' ' + room.note, 'note-text'))
  btn.append(span(sharedName ? identity(room) : room.name, 'name'), status, preview)
  btn.onclick = () => choose(room)
  return btn
}

function renderBoard() {
  const floors = new Map()
  const names = new Map()
  for (const room of ledger.rooms) {
    names.set(room.name, (names.get(room.name) || 0) + 1)
    if (!floors.has(room.floor)) floors.set(room.floor, [])
    floors.get(room.floor).push(room)
  }
  options('floor', [...floors.keys()], '全部樓層', ledger.filters.floor)
  options('filter', statuses, '全部狀態', ledger.filters.status)
  const total = ledger.rooms.filter(room => matches(room)).length
  $('count').textContent = total + ' / ' + ledger.rooms.length + ' 間'
  $('empty').hidden = total > 0
  $('list').replaceChildren()
  for (const [floor, rooms] of floors) {
    const visible = rooms.filter(room => matches(room))
    if (!visible.length) continue
    const section = document.createElement('section')
    const title = document.createElement('h3')
    const completed = rooms.filter(room => room.status === '完成').length
    title.append(span(floor, 'floor-name'), span('', 'rule'), span('完成 ' + completed + ' / ' + rooms.length, 'progress'))
    const grid = document.createElement('div')
    grid.className = 'rooms'
    grid.append(...visible.map(room => roomButton(room, names.get(room.name) > 1)))
    section.append(title, grid)
    $('list').append(section)
  }
}

// Move through the saved register order, including from a room that just left the filter.
function neighbor(direction) {
  const rooms = ledger.rooms
  const from = rooms.indexOf(selected())
  for (let i = 1; i < rooms.length; ++i) {
    const room = rooms[(from + i * direction + rooms.length) % rooms.length]
    if (matches(room)) return room
  }
}

function notify(message = '', kind = '') {
  $('message').textContent = message
  $('message').className = kind
}

const undoButton = $('undo')
const memoRow = undoButton.parentElement

function render(message, keepInput = false) {
  renderBoard()
  const current = selected()
  $('details').hidden = !current
  const previous = ledger.undo && ledger.rooms.find(item => item.id === ledger.undo.id)
  undoButton.disabled = !previous
  $('undoTarget').textContent = previous ? identity(previous) : ''
  undoButton.title = previous ? '復原 ' + identity(previous) + ' 上一次修改' : '還沒有可復原的修改'
  const container = current ? memoRow : $('inspection')
  if (undoButton.parentElement !== container) container.append(undoButton)
  const feedback = current ? $('status-label').parentElement : $('inspection')
  if ($('message').parentElement !== feedback) feedback.append($('message'))
  if (current) {
    $('level').textContent = current.floor
    $('number').textContent = current.name
    $('compact-room').textContent = identity(current)
    $('outside').hidden = matches(current)
    if (!keepInput) {
      radio().value = current.status
      $('note').value = current.note
      $('note').scrollTop = 0
    }
    for (const [id, direction] of [['prev', -1], ['next', 1]]) {
      const target = neighbor(direction)
      $(id).disabled = !target
      $(id).title = target ? identity(target) : '篩選內沒有其他房間'
      $(id).setAttribute('aria-description', $(id).title)
    }
  }
  notify(message)
}

function persist(work, message, keepInput) {
  try {
    localStorage.setItem(key, JSON.stringify(work))
  } catch {
    notify('無法寫入此裝置，請騰出儲存空間後再試。', 'error')
    return false
  }
  ledger = work
  render(message, keepInput)
  return true
}

function changed() {
  const room = selected()
  return room && (room.status !== radio().value || room.note.replace(/\r\n?/g, '\n') !== $('note').value)
}

function confirmLeave() {
  return !changed() || confirm(identity(selected()) + ' 有未儲存的修改。要捨棄修改嗎？')
}

function showEditor(focus = true) {
  if (focus) $('room').focus({preventScroll: true})
  if (matchMedia('(max-width: 849px)').matches) window.scrollTo(0, 0)
  else if ($('room').getBoundingClientRect().top < 0) $('inspection').scrollIntoView({block:'start'})
}

function choose(room, focus = true) {
  if (!room) return
  if (room.id === ledger.selectedId) return showEditor(focus)
  const origin = document.activeElement
  if (confirmLeave() && persist({...ledger, selectedId:room.id})) showEditor(focus || origin.disabled)
}

$('prev').onclick = () => choose(neighbor(-1), false)
$('next').onclick = () => choose(neighbor(1), false)
$('details').oninput = () => notify(changed() ? '尚未儲存' : '', 'draft')

// Keep the note and the save action together when the keyboard reduces the viewport.
function revealSave() {
  if (document.activeElement !== $('note')) return
  requestAnimationFrame(() => {
    if (document.activeElement !== $('note')) return
    const viewport = window.visualViewport
    const bottom = $('save').getBoundingClientRect().bottom
    const top = $('note').getBoundingClientRect().top
    const available = viewport?.height ?? window.innerHeight
    if (bottom - top + 12 <= available) $('save').scrollIntoView({block: 'nearest'})
  })
}
$('note').addEventListener('focus', revealSave)
window.visualViewport?.addEventListener('resize', revealSave)


function applyFilters(filters) {
  const keep = selected() && matches(selected(), filters)
  const selectedId = keep ? ledger.selectedId : ledger.rooms.find(room => matches(room, filters))?.id ?? null
  if ((!keep && !confirmLeave()) || !persist({...ledger, filters, selectedId}, keep && changed() ? '尚未儲存' : '', keep)) {
    $('floor').value = ledger.filters.floor
    $('filter').value = ledger.filters.status
  }
}

$('floor').onchange = $('filter').onchange = () => applyFilters({floor: $('floor').value, status: $('filter').value})
$('clear').onclick = () => {
  applyFilters({floor:'all', status:'all'})
  $('floor').focus({preventScroll:true})
}

$('details').onsubmit = event => {
  event.preventDefault()
  const current = selected()
  const work = {...ledger}
  if (changed()) {
    const {id, status, note} = current
    work.undo = {id, status, note}
    const nextNote = note.replace(/\r\n?/g, '\n') === $('note').value ? note : $('note').value
    work.rooms = ledger.rooms.map(room => room === current ? {...room, status: radio().value, note: nextNote} : room)
  }
  if (persist(work, '已儲存 ' + identity(current), true)) showEditor(false)
}

undoButton.onclick = () => {
  if (!ledger.undo || !confirmLeave()) return
  const selectedId = ledger.undo.id
  const rooms = ledger.rooms.map(room => room.id === selectedId ? {...room, ...ledger.undo} : room)
  const room = rooms.find(item => item.id === selectedId)
  if (persist({...ledger, rooms, selectedId, undo:null}, '已復原 ' + identity(room))) showEditor()
}

$('export').onclick = () => {
  if (changed() && !confirm('有尚未儲存的修改。只匯出上次儲存的紀錄嗎？')) return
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
  event.target.value = ''
  try {
    const work = JSON.parse(await file.text())
    if (work.format !== key || !Array.isArray(work.rooms) || !work.filters ||
        !work.rooms.every(room => typeof room.note === 'string' && statuses.includes(room.status))) {
      throw new Error()
    }
    if (confirmLeave() && persist(work, '已匯入 ' + work.rooms.length + ' 間房')) {
      if (selected()) showEditor(false)
      else $('floor').focus()
    }
  } catch {
    notify('無法匯入，請選擇巡房工作檔。', 'error')
  }
}

render()
