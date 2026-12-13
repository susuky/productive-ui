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
const icons = { '待檢': 'clock', '待修': 'tools', '完成': 'check' }
const label = room => room.floor + ' ' + room.name
let ledger = initial
let startup = ''
try {
  ledger = JSON.parse(localStorage.getItem(key)) || initial
} catch {
  startup = '讀取失敗，請匯入工作檔'
}
const selected = () => ledger.rooms.find(room => room.id === ledger.selectedId)
const options = (id, items, value) => {
  $(id).replaceChildren(...items.map(v => new Option(v === 'all' ? '全部' : v, v)))
  $(id).value = value
}
function matches(room, filters = ledger.filters) {
  const {floor, status} = filters
  return (floor === 'all' || room.floor === floor) && (status === 'all' || room.status === status)
}

// Follow the file's original order, including when the open room has just left the filter.
function nextRoom() {
  const { rooms, selectedId } = ledger
  const start = rooms.findIndex(room => room.id === selectedId)
  for (let step = 1; step < rooms.length; step++) {
    const room = rooms[(start + step) % rooms.length]
    if (matches(room)) return room
  }
}
function element(tag, className, text = '') {
  const node = document.createElement(tag)
  node.className = className
  node.textContent = text
  return node
}
function roomButton(room) {
  const pick = element('button', 'pick')
  pick.type = 'button'
  pick.dataset.id = room.id
  pick.append(element('span', 'a11y', '選取 ' + room.floor + ' '))
  pick.setAttribute('aria-pressed', String(room.id === ledger.selectedId))
  const copy = element('span', 'room-copy')
  copy.append(element('span', 'number', room.name))
  if (room.note) copy.append(element('span', 'preview', room.note))
  const state = element('span', 'state', room.status)
  state.dataset.state = room.status
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(icon.namespaceURI, 'use')
  use.setAttribute('href', '#' + icons[room.status])
  icon.setAttribute('aria-hidden', 'true')
  icon.append(use)
  state.prepend(icon)
  pick.append(copy, state)
  pick.onclick = () => {
    if (room.id === ledger.selectedId) return showRoom()
    leaveRoom(() => persist({...ledger, selectedId: room.id}, '', true))
  }
  return pick
}
function renderList() {
  const floors = new Map()
  let count = 0
  for (const room of ledger.rooms) {
    if (!floors.has(room.floor)) floors.set(room.floor, [])
    floors.get(room.floor).push(room)
  }
  options('floor', ['all', ...floors.keys()], ledger.filters.floor)
  options('filter', ['all', ...statuses], ledger.filters.status)
  const groups = []
  for (const [floor, all] of floors) {
    const visible = all.filter(room => matches(room))
    if (!visible.length) continue
    count += visible.length
    const group = element('section', 'floor')
    const title = element('h3', 'floor-title')
    const done = all.filter(room => room.status === '完成').length
    const meter = element('span', 'meter')
    meter.setAttribute('aria-hidden', 'true')
    const fill = element('span', 'fill')
    fill.style.width = done / all.length * 100 + '%'
    meter.append(fill)
    title.append(element('span', 'floor-name', floor), meter,
      element('span', 'progress', '完成 ' + done + '/' + all.length))
    group.append(title, ...visible.map(roomButton))
    groups.push(group)
  }
  $('count').textContent = count + ' / ' + ledger.rooms.length + ' 間'
  $('list').replaceChildren(...groups)
  $('empty').hidden = count !== 0
  $('clear').hidden = ledger.filters.floor === 'all' && ledger.filters.status === 'all'
}

function message(text, error = false) {
  const node = $(selected() ? 'message' : 'empty-notice')
  node.classList.toggle('error', error)
  if (node.textContent !== text) node.textContent = text
}

function showNext(changed = false) {
  const next = nextRoom()
  $('next').disabled = !next
  $('destination').textContent = next ? label(next) : ''
  $('next-label').textContent = next ? (changed ? '儲存並換房' : '下一間') : '無下一間'
}

function render(text = '', error = false) {
  renderList()
  const previous = ledger.rooms.find(room => room.id === ledger.undo?.id)
  $('undo').disabled = !previous
  $('undo-target').textContent = previous ? ' ' + label(previous) : ''
  $('undo').title = previous ? '復原 ' + label(previous) + ' 的狀態與備註' : '尚無可復原的修改'
  const room = selected()
  $('details').hidden = !room
  $('empty-notice').hidden = !!room
  $('tag').hidden = !room
  $('tag').textContent = room?.floor ?? ''
  $('name').textContent = room?.name ?? '尚未選房'
  if (room) {
    $('outside').hidden = matches(room)
    $('details').elements.status.value = room.status
    $('note').value = room.note
    $('note').scrollTop = 0
    showNext()
  }
  message(text || (!room && $('empty').hidden ? '請選擇要巡檢的房間' : ''), error)
}

function showRoom() {
  $('room').focus({preventScroll:true})
  const top = document.querySelector('.editor').getBoundingClientRect().top
  if (top < 0) window.scrollTo(0, 0)
}

function persist(work, text = '', move = false, keepDraft = false) {
  try {
    localStorage.setItem(key, JSON.stringify(work))
  } catch {
    $('floor').value = ledger.filters.floor
    $('filter').value = ledger.filters.status
    message('寫入失敗，請釋出空間再試', true)
    return
  }
  ledger = work
  if (keepDraft) {
    renderList()
    showNext(true)
    $('outside').hidden = true
  } else {
    render(text)
  }
  if (move) showRoom()
}

function draft() {
  const room = selected()
  if (!room) return
  const status = $('details').elements.status.value
  // A native textarea presents CRLF as LF. Leave an untouched note byte-for-byte as received.
  const note = $('note').value === room.note.replace(/\r\n?/g, '\n') ? room.note : $('note').value
  if (status !== room.status || note !== room.note) return {status, note}
}

function leaveRoom(proceed) {
  if (!draft()) return proceed()
  const dialog = $('unsaved')
  $('confirm-title').textContent = label(selected()) + ' 的修改尚未儲存'
  dialog.returnValue = ''
  dialog.onclose = () => {
    if (dialog.returnValue === 'discard') proceed()
  }
  dialog.showModal()
}

// Keep the note and its actions together when the phone keyboard opens.
function revealActions() {
  if (document.activeElement !== $('note')) return
  const view = window.visualViewport
  const edge = $('save').getBoundingClientRect().bottom + 6
  const overflow = edge - (view ? view.height + view.offsetTop : innerHeight)
  if (overflow > 0 && edge - $('note').getBoundingClientRect().top <= (view?.height ?? innerHeight)) {
    window.scrollBy(0, Math.ceil(overflow))
  }
}
;(window.visualViewport || window).addEventListener('resize', revealActions)
$('note').addEventListener('focus', revealActions)

$('details').oninput = () => {
  const changed = draft()
  message(changed ? '未儲存' : '')
  if (!$('next').disabled) {
    const text = changed ? '儲存並換房' : '下一間'
    if ($('next-label').textContent !== text) $('next-label').textContent = text
  }
}

function save(advance) {
  const room = selected()
  const edit = draft()
  const next = advance && nextRoom()
  const work = {...ledger}
  if (edit) {
    const {id, status, note} = room
    work.undo = {id, status, note}
    work.rooms = ledger.rooms.map(r => r.id === id ? {...r, ...edit} : r)
  }
  if (next) work.selectedId = next.id
  persist(work, edit || !next ? '已儲存 ' + label(room) : '', !!next)
}
$('details').onsubmit = event => {
  event.preventDefault()
  save(false)
}
$('next').onclick = () => save(true)
$('undo').onclick = () => leaveRoom(() => {
  const { undo } = ledger
  const room = ledger.rooms.find(r => r.id === undo.id)
  const rooms = ledger.rooms.map(r => r.id === undo.id ? {...r, ...undo} : r)
  persist({...ledger, rooms, selectedId: room.id, undo: null}, '已復原 ' + label(room), true)
})

function filterBy(filters) {
  const current = selected()
  const keep = current && matches(current, filters)
  const selectedId = keep ? current.id : ledger.rooms.find(r => matches(r, filters))?.id ?? null
  if (keep && draft()) return persist({...ledger, filters}, '', false, true)
  $('floor').value = ledger.filters.floor
  $('filter').value = ledger.filters.status
  leaveRoom(() => persist({...ledger, filters, selectedId}))
}
$('floor').onchange = $('filter').onchange = () => filterBy({floor: $('floor').value, status: $('filter').value})
$('clear').onclick = () => filterBy({floor:'all',status:'all'})

$('export').onclick = () => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(ledger, null, 2)], {type:'application/json'}))
  link.download = 'room-ledger.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  message(draft() ? '已匯出儲存版，修改尚未儲存' : '已匯出全部 ' + ledger.rooms.length + ' 間')
}

$('open').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  let work
  try {
    work = JSON.parse(await file.text())
    if (work.format !== key || !Array.isArray(work.rooms) || !work.filters ||
      !work.rooms.every(r => statuses.includes(r.status) &&
        [r.id, r.floor, r.name, r.note].every(v => typeof v === 'string'))) throw Error()
  } catch {
    message('匯入失敗，請選擇巡房工作檔', true)
    return
  }
  leaveRoom(() => persist(work, '已匯入 ' + work.rooms.length + ' 間', true))
}
render(startup, !!startup)
