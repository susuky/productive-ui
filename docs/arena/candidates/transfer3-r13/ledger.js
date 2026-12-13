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
const icons = {待檢: 'clock', 待修: 'wrench', 完成: 'done'}
const title = room => room.floor + ' ' + room.name
const selected = () => ledger.rooms.find(room => room.id === ledger.selectedId)
const matches = (room, filters = ledger.filters) =>
  (filters.floor === 'all' || room.floor === filters.floor) &&
  (filters.status === 'all' || room.status === filters.status)
const statusField = $('details').elements.namedItem('status')
const draftKey = key + '/draft'
const redoKey = key + '/redo'

function readCache(storage, name) {
  try { return JSON.parse(window[storage].getItem(name)) }
  catch { return null }
}
function keepInTab(name, value) {
  try {
    if (value) sessionStorage.setItem(name, JSON.stringify(value))
    else sessionStorage.removeItem(name)
  } catch { /* The work file lives in localStorage. */ }
}

let ledger = readCache('localStorage', key) || initial
let redo = readCache('sessionStorage', redoKey)
let visible = []
const validFor = (copy, room) => copy && room && copy.id === room.id &&
  copy.before.status === room.status && copy.before.note === room.note
if (ledger.undo || !validFor(redo, ledger.rooms.find(room => room.id === redo?.id))) redo = null

function node(tag, className, value) {
  const element = document.createElement(tag)
  element.className = className
  if (value !== undefined) element.textContent = value
  return element
}
function icon(name) {
  const ns = 'http://www.w3.org/2000/svg'
  const symbol = document.createElementNS(ns, 'svg')
  const use = document.createElementNS(ns, 'use')
  symbol.setAttribute('aria-hidden', 'true')
  use.setAttribute('href', '#i-' + name)
  symbol.append(use)
  return symbol
}
function options(id, values, value, allLabel) {
  const field = $(id)
  field.replaceChildren(new Option(allLabel, 'all'), ...values.map(v => new Option(v, v)))
  field.value = value
}

function roomRow(room) {
  const button = node('button', 'room')
  const isSelected = room.id === ledger.selectedId
  const kind = icons[room.status]
  const badge = node('span', 'badge')
  badge.dataset.kind = kind
  badge.append(icon(kind), room.status)
  button.setAttribute('aria-current', String(isSelected))
  button.setAttribute('aria-label', ['選取', title(room), room.note, room.status].join(' '))
  button.append(node('span','level',room.floor), ' ', node('span','number',room.name), ' ',
    node('span','preview',room.note), ' ', badge, icon('next'))
  button.onclick = event => {
    if (isSelected) return
    const keyboard = event.detail === 0
    beforeLeaving(() => select(room.id, keyboard))
  }
  return button
}

function renderList() {
  visible = ledger.rooms.filter(room => matches(room))
  const groups = new Map()
  for (const room of visible) {
    if (!groups.has(room.floor)) groups.set(room.floor, [])
    groups.get(room.floor).push(room)
  }
  $('count').textContent = visible.length + ' / ' + ledger.rooms.length + ' 間'
  $('empty').hidden = visible.length !== 0
  $('reset').hidden = !ledger.rooms.length
  const fragment = document.createDocumentFragment()
  for (const [floor, rooms] of groups) {
    const section = node('div','floor')
    const head = node('div','floor-head')
    head.append(node('h3','',floor))
    const completed = rooms.filter(room => room.status === '完成').length
    if (ledger.filters.status === 'all') {
      const track = node('span','track')
      track.setAttribute('aria-hidden','true')
      if (rooms.length <= 14) {
        rooms.forEach((_, i) => track.append(node('i', i < completed ? 'filled' : '')))
      } else {
        const done = node('i', 'filled')
        done.style.flexGrow = completed
        const rest = node('i', '')
        rest.style.flexGrow = rooms.length - completed
        track.append(done, rest)
      }
      head.append(track, node('small','', '完成 ' + completed + ' / ' + rooms.length))
    } else {
      head.append(node('small','', ledger.filters.status + ' ' + rooms.length + ' 間'))
    }
    section.append(head, ...rooms.map(roomRow))
    fragment.append(section)
  }
  $('list').replaceChildren(fragment)
}

function revealRoom(keyboard = false) {
  const target = $('list').querySelector('[aria-current="true"]')
  if (!target) return
  if (keyboard) target.focus({preventScroll: true})
  const pane = $('rooms')
  if (pane.scrollHeight > pane.clientHeight) {
    const bounds = pane.getBoundingClientRect()
    const row = target.getBoundingClientRect()
    if (row.top < bounds.top || row.bottom > bounds.bottom)
      pane.scrollTop += row.top - bounds.top - (bounds.height - row.height) / 2
  } else if (keyboard) target.scrollIntoView({block: 'nearest'})
}

function historyControl() {
  const previous = ledger.undo || redo
  const room = ledger.rooms.find(item => item.id === previous?.id)
  const label = redo ? '重做' : '復原'
  $('undo').disabled = !room
  $('undo').title = room ? label + ' ' + title(room) + ' 為' + previous.status : '尚無可復原的修改'
  $('undo').setAttribute('aria-label', room ? label + ' ' + title(room) : label)
  $('undo').querySelector('use').setAttribute('href', redo ? '#i-redo' : '#i-undo')
  $('undo').querySelector('span').textContent = label
  $('undo').querySelector('small').textContent = room ? title(room) : ''
}

function adjacent(direction) {
  const start = ledger.rooms.indexOf(selected())
  const length = ledger.rooms.length
  for (let offset = 1; offset < length; offset++) {
    const room = ledger.rooms[(start + direction * offset + length) % length]
    if (matches(room)) return room
  }
  return null
}

function isDirty() {
  const room = selected()
  return room && (room.status !== statusField.value || normalNote(room.note) !== $('note').value)
}
// A native textarea normalizes line endings. Keep original bytes on status-only edits.
const normalNote = text => text.replace(/\r\n?/g, '\n')
function values() {
  const room = selected()
  return {id: room.id, status: statusField.value,
    note: normalNote(room.note) === $('note').value ? room.note : $('note').value}
}
const snapshot = ({id, status, note}) => ({id, status, note})

function editorState(message = '') {
  const dirty = isDirty()
  $('message').textContent = dirty ? '尚未儲存' : message
  $('message').classList.toggle('dirty', !!dirty)
  const andGo = dirty && !$('next').disabled
  $('next').classList.toggle('commit', !!andGo)
  $('next').querySelector('span').textContent = andGo ? '儲存並換房' : '下一間'
}

function render(message, keyboard = false) {
  options('floor', [...new Set(ledger.rooms.map(room => room.floor))], ledger.filters.floor, '全部樓層')
  options('filter', statuses, ledger.filters.status, '全部狀態')
  renderList()
  const room = selected()
  $('details').hidden = !room
  $('noSelection').hidden = !!room || !visible.length
  historyControl()
  if (room) {
    $('room').replaceChildren(node('span','', room.floor), ' ' + room.name)
    $('room').classList.toggle('numeric', /^\d+$/.test(room.name))
    $('room').parentNode.classList.toggle('lounge', room.name.includes('交誼廳'))
    $('outside').hidden = matches(room)
    statusField.value = room.status
    $('note').value = room.note
    $('note').scrollTop = 0
    for (const [id, direction] of [['prev', -1],['next', 1]]) {
      const other = adjacent(direction)
      $(id).disabled = !other
      $(id).title = other ? title(other) : '篩選範圍內沒有其他房間'
    }
    editorState(message)
  }
  revealRoom(keyboard)
}

function trouble(text = '') {
  $('alert').textContent = text
  $('alert').hidden = !text
}

// Only advance the register, the current position and history after the same write succeeds.
function commit(work, message = '', nextRedo = redo, keyboard = false) {
  try { localStorage.setItem(key, JSON.stringify(work)) }
  catch {
    trouble('裝置儲存失敗，請釋出空間後再試。')
    $('floor').value = ledger.filters.floor
    $('filter').value = ledger.filters.status
    revealRoom()
    return false
  }
  ledger = work
  redo = nextRedo
  keepInTab(redoKey, redo)
  keepInTab(draftKey, null)
  trouble()
  render(message, keyboard)
  return true
}

function select(id, keyboard) {
  return commit({...ledger, selectedId: id}, '', redo, keyboard)
}

function filter(filters) {
  const room = selected()
  const selectedId = room && matches(room,filters) ? room.id :
    ledger.rooms.find(item => matches(item,filters))?.id ?? null
  $('rooms').scrollTop = 0
  commit({...ledger, filters, selectedId})
}

function changed(work, update, undo, selectedId) {
  const rooms = work.rooms.map(room => room.id === update.id ? {...room, ...update} : room)
  return {...work, rooms, undo, selectedId}
}

function save(next) {
  const room = selected()
  const dirty = isDirty()
  const work = dirty
    ? changed(ledger, values(), snapshot(room), next?.id ?? room.id)
    : {...ledger, selectedId: next?.id ?? room.id}
  return commit(work, '已儲存 ' + title(room), dirty ? null : redo)
}

function reverse() {
  const update = ledger.undo || redo
  if (!update) return
  const room = ledger.rooms.find(item => item.id === update.id)
  const prior = snapshot(room)
  const work = changed(ledger, snapshot(update), redo ? prior : null, room.id)
  commit(work, (redo ? '已重做 ' : '已復原 ') + title(room),
    redo ? null : {...prior, before: snapshot(update)})
}

function beforeLeaving(action, kind = 'navigate') {
  if (!isDirty()) { action(); return }
  const dialog = $('pending')
  const exporting = kind === 'export'
  $('pending-title').textContent = title(selected()) + ' 尚未儲存'
  $('pending-text').textContent = {
    navigate: '要先儲存這次的狀態和備註嗎？',
    undo: '捨棄目前的編輯，回到上一次修改的房間？',
    import: '匯入會取代目前的巡房紀錄及編輯內容。',
    export: '工作檔會包含全部房間、篩選和復原紀錄。'
  }[kind]
  $('keep').hidden = kind === 'undo' || kind === 'import'
  $('keep').textContent = exporting ? '儲存並匯出' : '先儲存'
  $('discard').textContent = exporting ? '只匯出已存紀錄' : '捨棄'
  dialog.returnValue = 'cancel'
  dialog.onclose = () => {
    if (dialog.returnValue === 'discard' || (dialog.returnValue === 'save' && save())) action()
  }
  dialog.showModal()
}

$('floor').onchange = $('filter').onchange = () => {
  const filters = {floor: $('floor').value, status: $('filter').value}
  $('floor').value = ledger.filters.floor
  $('filter').value = ledger.filters.status
  beforeLeaving(() => filter(filters))
}
$('reset').onclick = () => beforeLeaving(() => filter({floor:'all', status:'all'}))
$('details').oninput = () => {
  editorState()
  keepInTab(draftKey, isDirty() ? {...values(), before: snapshot(selected())} : null)
}
$('details').onsubmit = event => {
  event.preventDefault()
  save()
}
$('prev').onclick = () => {
  const previous = adjacent(-1)
  if (previous) beforeLeaving(() => select(previous.id))
}
$('next').onclick = () => {
  const next = adjacent(1)
  if (next) isDirty() ? save(next) : select(next.id)
}
$('undo').onclick = () => beforeLeaving(reverse, 'undo')

document.addEventListener('keydown', event => {
  if (!(event.ctrlKey || event.metaKey) || event.isComposing || $('pending').open) return
  const key = event.key.toLowerCase()
  if (key === 's' && selected()) {
    event.preventDefault()
    save()
  }
  if (event.target.matches('input, textarea, select')) return
  if (key === 'z' && !event.shiftKey && ledger.undo ||
      (key === 'z' && event.shiftKey || key === 'y') && redo) {
    event.preventDefault()
    $('undo').click()
  }
})

$('export').onclick = () => beforeLeaving(() => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(ledger, null, 2)], {type:'application/json'}))
  link.download = 'room-ledger.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}, 'export')

function isRegister(work) {
  const record = item => item && typeof item.id === 'string' &&
    statuses.includes(item.status) && typeof item.note === 'string'
  return work?.format === key && Array.isArray(work.rooms) &&
    work.rooms.every(room => record(room) && typeof room.floor === 'string' && typeof room.name === 'string') &&
    work.filters && typeof work.filters.floor === 'string' &&
    ['all', ...statuses].includes(work.filters.status) &&
    (work.selectedId === null || work.rooms.some(room => room.id === work.selectedId)) &&
    (work.undo === null || record(work.undo) && work.rooms.some(room => room.id === work.undo.id))
}
$('open').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  let work
  try { work = JSON.parse(await file.text()) }
  catch { trouble('讀取失敗，請匯入有效的巡房 JSON 工作檔。'); return }
  if (!isRegister(work)) { trouble('請選擇 room-ledger/v1 巡房工作檔。'); return }
  beforeLeaving(() => {
    if (commit(work, '已匯入 ' + work.rooms.length + ' 間', null)) {
      window.scrollTo(0,0)
      revealRoom()
    }
  }, 'import')
}
render()
const draft = readCache('sessionStorage', draftKey)
if (validFor(draft, selected())) {
  statusField.value = draft.status
  $('note').value = draft.note
  editorState()
}
function fitEditor() {
  const viewport = window.visualViewport
  if (document.activeElement !== $('note') || viewport?.scale > 1) return
  const height = viewport?.height ?? window.innerHeight
  if (height < 390 && window.innerWidth <= 790) {
    $('details').scrollIntoView({block: 'end'})
  }
}
window.addEventListener('resize', () => {
  revealRoom()
  fitEditor()
})
window.visualViewport?.addEventListener('resize', fitEditor)
$('note').addEventListener('focus', fitEditor)
