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

function options(id, items, value) {
  $(id).replaceChildren(...items.map(v => new Option(v === 'all' ? '全部' : v, v)))
  $(id).value = value
}

function render(message = '') {
  const visible = ledger.rooms.filter(matches)
  options('floor', ['all', ...new Set(ledger.rooms.map(room => room.floor))], ledger.filters.floor)
  options('filter', ['all', ...statuses], ledger.filters.status)
  $('count').textContent = visible.length + ' / ' + ledger.rooms.length
  $('empty').hidden = visible.length !== 0
  $('list').replaceChildren()
  for (const room of visible) {
    const row = $('list').insertRow()
    row.setAttribute('aria-selected', String(ledger.selectedId === room.id))
    for (const value of [room.floor, room.name, room.status]) row.insertCell().textContent = value
    const pick = document.createElement('button')
    pick.textContent = '選取'
    pick.setAttribute('aria-label', '選取 ' + room.floor + ' ' + room.name)
    pick.onclick = () => {
      ledger.selectedId = room.id
      persist()
    }
    row.insertCell().append(pick)
  }
  const current = selected()
  $('details').hidden = !current
  if (current) {
    $('room').textContent = current.floor + ' ' + current.name
    options('status', statuses, current.status)
    $('note').value = current.note
  }
  $('undo').disabled = !ledger.undo
  $('message').textContent = message
}

function persist(message) {
  localStorage.setItem(key, JSON.stringify(ledger))
  render(message)
}

$('floor').onchange = $('filter').onchange = () => {
  ledger.filters = { floor: $('floor').value, status: $('filter').value }
  if (!selected() || !matches(selected())) ledger.selectedId = ledger.rooms.find(matches)?.id ?? null
  persist()
}

$('details').onsubmit = event => {
  event.preventDefault()
  const room = selected()
  const { id, status, note } = room
  if (status !== $('status').value || note !== $('note').value) {
    ledger.undo = { id, status, note }
    room.status = $('status').value
    room.note = $('note').value
  }
  persist('已儲存 ' + room.floor + ' ' + room.name)
}

$('undo').onclick = () => {
  const room = ledger.rooms.find(item => item.id === ledger.undo.id)
  Object.assign(room, ledger.undo)
  ledger.selectedId = room.id
  ledger.undo = null
  persist('已復原 ' + room.floor + ' ' + room.name)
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
    if (work.format !== key || !Array.isArray(work.rooms) || !work.filters) throw new Error('請選擇巡房工作檔')
    ledger = work
    persist('已匯入 ' + file.name)
  } catch (error) {
    $('message').textContent = error.message
  }
  event.target.value = ''
}
render()
