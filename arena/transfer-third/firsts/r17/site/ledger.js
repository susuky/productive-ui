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

const mobile = matchMedia('(max-width: 860px)')
const glyph = { '待檢': 'clock', '待修': 'tool', '完成': 'done' }
const form = $('details')
const picker = $('picker')
const list = $('list')
let noticeTimer

function element(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text != null) node.textContent = text
  return node
}

function options(id, items, label) {
  const select = $(id)
  const value = ledger.filters[id === 'floor' ? 'floor' : 'status']
  select.replaceChildren(new Option(label, 'all'), ...items.map(item => new Option(item, item)))
  select.value = value
  select.parentElement.classList.toggle('active', value !== 'all')
}

function notify(text, error = false) {
  clearTimeout(noticeTimer)
  const parent = error || form.hidden ? document.body : $('feedback').parentNode
  parent.append($('message'))
  $('message').textContent = text
  $('message').classList.toggle('error', error)
  noticeTimer = setTimeout(() => { $('message').textContent = '' }, error ? 4000 : 1900)
}

function badge(status) {
  const label = element('span', 'badge', status)
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(icon.namespaceURI, 'use')
  icon.setAttribute('aria-hidden', 'true')
  use.setAttribute('href', '#' + glyph[status])
  icon.append(use)
  label.prepend(icon)
  return label
}

function pickButton(room) {
  const button = element('button', 'pick')
  const fullName = room.floor + ' ' + room.name
  button.type = 'button'
  button.dataset.state = room.status
  button.setAttribute('aria-label', '選取 ' + fullName)
  button.setAttribute('aria-description', room.status + ' ' + room.note)
  button.setAttribute('aria-current', String(ledger.selectedId === room.id))
  button.title = fullName + ' · ' + room.status + (room.note ? '\n' + room.note : '')
  const number = element('span', 'number', room.name)
  number.prepend(element('small', '', room.floor))
  button.append(number, element('span', 'excerpt', room.note), badge(room.status))
  button.onclick = () => {
    closePicker()
    if (room.id === ledger.selectedId) return
    const focusRow = button.matches(':focus-visible')
    ledger.selectedId = room.id
    persist()
    if (focusRow) list.querySelector('[aria-current=true]')?.focus({ preventScroll: true })
  }
  return button
}

function floorColumn(floor, rooms) {
  const section = element('section', 'floor')
  const done = rooms.filter(room => room.status === '完成').length
  const heading = element('h3')
  const progress = element('div', 'progress')
  const fill = element('i')
  fill.style.width = (100 * done / rooms.length) + '%'
  progress.append(fill)
  heading.append(element('strong', '', floor))
  if (ledger.filters.status === 'all') {
    heading.append(progress, element('span', '', done + ' / ' + rooms.length + ' 完成'))
  } else {
    heading.append(element('span', '', ledger.filters.status + ' ' + rooms.length + ' 間'))
  }
  const rows = element('div', 'rooms')
  rows.append(...rooms.map(pickButton))
  section.append(heading, rows)
  return section
}

function revealRoom() {
  if (!mobile.matches || picker.open) return
  const current = list.querySelector('[aria-current=true]')
  list.scrollLeft = current ? current.offsetLeft - list.offsetLeft - (list.clientWidth - current.offsetWidth) / 2 : 0
}

function render(message) {
  const visible = ledger.rooms.filter(matches)
  const current = selected()
  const groups = new Map()
  for (const room of visible) {
    if (!groups.has(room.floor)) groups.set(room.floor, [])
    groups.get(room.floor).push(room)
  }
  options('floor', [...new Set(ledger.rooms.map(room => room.floor))], '全部樓層')
  options('filter', statuses, '全部狀態')
  $('count').textContent = $('pickerCount').textContent = visible.length + ' / ' + ledger.rooms.length + ' 間'
  list.replaceChildren(...Array.from(groups, ([floor, rooms]) => floorColumn(floor, rooms)))
  $('empty').hidden = visible.length !== 0
  $('showRooms').disabled = visible.length === 0
  $('clear').hidden = ledger.filters.floor === 'all' && ledger.filters.status === 'all'
  $('undo').disabled = !ledger.undo
  const prior = ledger.rooms.find(room => room.id === ledger.undo?.id)
  $('undo').title = prior ? '復原 ' + prior.floor + ' ' + prior.name + ' 的修改' : '復原上次修改'
  form.hidden = !current
  $('prompt').hidden = !!current
  $('prompt').querySelector('span').textContent = visible.length ? '請選取房間' : '尚未選房'
  $('position').textContent = current && matches(current) ? '第 ' + (visible.indexOf(current) + 1) + ' 間，共 ' + visible.length + ' 間' : ''
  if (current) {
    $('room').replaceChildren(element('span', '', current.floor), ' ', element('strong', '', current.name))
    $('room').classList.toggle('named', !/^\d{1,4}$/.test(current.name))
    form.elements.status.value = current.status
    $('note').value = current.note
    $('note').scrollTop = 0
    for (const [id, direction] of [['prev', -1], ['next', 1]]) {
      const target = neighbor(direction)
      $(id).disabled = !target
      $(id).title = target ? (direction === 1 ? '下一間' : '上一間') + ' · ' + target.floor + ' ' + target.name : '沒有其他符合條件的房間'
    }
    updateDraft()
  }
  revealRoom()
  if (message) notify(message)
}

function persist(message) {
  localStorage.setItem(key, JSON.stringify(ledger))
  render(message)
}

function changeFilters(floor, status) {
  ledger.filters = { floor, status }
  if (!selected() || !matches(selected())) ledger.selectedId = ledger.rooms.find(matches)?.id ?? null
  persist()
}

$('floor').onchange = $('filter').onchange = () => changeFilters($('floor').value, $('filter').value)
$('clear').onclick = () => changeFilters('all', 'all')

function dirty() {
  const room = selected()
  return room.status !== form.elements.status.value || room.note.replace(/\r\n?/g, '\n') !== $('note').value
}

function updateDraft() {
  $('message').textContent = ''
  const changed = dirty()
  $('feedback').textContent = changed ? '尚未儲存' : matches(selected()) ? '' : '不在篩選結果內'
  $('feedback').classList.toggle('dirty', changed)
  $('next').querySelector('span').textContent = changed && !$('next').disabled ? '儲存並換房' : '下一間'
}

form.oninput = updateDraft

function save(advanceTo) {
  const room = selected()
  const { id, status, note } = room
  if (dirty()) {
    ledger.undo = { id, status, note }
    room.status = form.elements.status.value
    if (note.replace(/\r\n?/g, '\n') !== $('note').value) room.note = $('note').value
  }
  if (advanceTo) ledger.selectedId = advanceTo.id
  persist(advanceTo ? '已儲存 ' + room.floor + ' ' + room.name : matches(room) ? '已儲存' : '已儲存 · 不在篩選中')
}

form.onsubmit = event => {
  event.preventDefault()
  save()
}

// Follow the register order, including when the current room has left the filter.
function neighbor(direction) {
  const { rooms, selectedId } = ledger
  const start = rooms.findIndex(room => room.id === selectedId)
  for (let i = 1; i < rooms.length; i++) {
    const room = rooms[(start + direction * i + rooms.length) % rooms.length]
    if (matches(room)) return room
  }
}

function move(direction) {
  const target = neighbor(direction)
  if (!target) return
  if (direction === 1 && dirty()) return save(target)
  ledger.selectedId = target.id
  persist()
}

$('prev').onclick = () => move(-1)
$('next').onclick = () => move(1)

$('undo').onclick = () => {
  const room = ledger.rooms.find(item => item.id === ledger.undo.id)
  Object.assign(room, ledger.undo)
  ledger.selectedId = room.id
  ledger.undo = null
  persist('已復原 ' + room.floor + ' ' + room.name)
}

function closePicker() {
  if (!picker.open) return
  picker.close()
  $('board').prepend(list)
  revealRoom()
}
$('showRooms').onclick = () => {
  picker.append(list)
  picker.showModal()
  list.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'center' })
}
$('close').onclick = closePicker
picker.oncancel = event => { event.preventDefault(); closePicker() }
picker.onclick = event => {
  if (event.target === picker && event.clientY < picker.getBoundingClientRect().top) closePicker()
}
mobile.onchange = () => { closePicker(); revealRoom() }

// Reflow on keyboard resize only. A focus change during a tap must not move its target.
window.addEventListener('resize', () => {
  document.body.classList.toggle('typing', innerHeight <= 510 && document.activeElement === $('note'))
})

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
    notify('匯入失敗，請選擇巡房工作檔', true)
  }
  event.target.value = ''
}
render()
