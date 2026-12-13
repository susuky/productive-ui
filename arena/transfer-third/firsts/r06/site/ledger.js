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

const kinds = { '待檢': 'pending', '待修': 'repair', '完成': 'done' }
const choices = $('details').elements.status
let originalNote = ''

function options(id, items, value) {
  const label = id === 'floor' ? '全部樓層' : '全部狀態'
  $(id).replaceChildren(new Option(label, 'all'), ...items.map(v => new Option(v, v)))
  $(id).value = value
  $(id).parentElement.classList.toggle('filtered', value !== 'all')
}

function filters() {
  options('floor', [...new Set(ledger.rooms.map(room => room.floor))], ledger.filters.floor)
  options('filter', statuses, ledger.filters.status)
}

function element(tag, cls, text = '') {
  const node = document.createElement(tag)
  node.className = cls
  node.textContent = text
  return node
}

function roomButton(room) {
  const button = element('button', 'pick')
  button.setAttribute('aria-pressed', String(room.id === ledger.selectedId))
  button.setAttribute('aria-label', '選取 ' + room.floor + ' ' + room.name)
  button.setAttribute('aria-description', room.status + ' ' + room.note)
  button.title = [room.floor, room.name, room.status, room.note].join(' ')
  const state = element('span', 'state ' + kinds[room.status])
  const icon = document.querySelector('#status .' + kinds[room.status] + ' svg')
  state.append(icon.cloneNode(true), room.status)
  button.append(element('span', 'room-name', room.name), element('span', 'preview', room.note), state)
  button.onclick = () => {
    if (selected() === room) return
    leave(() => pick(room))
  }
  return button
}

function floorGroup(floor, rooms) {
  const section = element('section', 'group')
  const head = element('div', 'floor-head')
  const all = ledger.rooms.filter(room => room.floor === floor)
  const complete = all.filter(room => room.status === '完成').length
  const caption = ledger.filters.status === 'all' ? '完成 ' : '全層完成 '
  const progress = element('progress', 'completion')
  progress.max = all.length
  progress.value = complete
  progress.setAttribute('aria-label', floor + ' 完成進度')
  head.append(element('h3', '', floor), progress, element('span', '', caption + complete + ' / ' + all.length))
  const grid = element('div', 'rooms')
  grid.append(...rooms.map(roomButton))
  section.append(head, grid)
  return section
}

function message(text, error = false) {
  const area = selected() ? $('message') : $('empty-message')
  area.classList.toggle('error', error)
  area.textContent = text
}

function showCurrent() {
  const active = $('list').querySelector('[aria-pressed=true]')
  if (!active) return
  const list = $('list')
  if (list.scrollHeight <= list.clientHeight) return
  const group = active.closest('.group')
  const bounds = list.getBoundingClientRect()
  const rect = active.getBoundingClientRect()
  const titleHeight = group.firstElementChild.offsetHeight
  if (rect.top < bounds.top + titleHeight || rect.bottom > bounds.bottom) {
    const top = group.offsetHeight <= bounds.height
      ? group.getBoundingClientRect().top : rect.top - titleHeight
    list.scrollTop += top - bounds.top
  }
}

function render(feedback = '') {
  const visible = ledger.rooms.filter(matches)
  const current = selected()
  const fromList = $('list').contains(document.activeElement)
  filters()
  $('count').textContent = visible.length + ' / ' + ledger.rooms.length + ' 間'
  $('empty').hidden = visible.length !== 0
  $('list').hidden = !visible.length
  const groups = new Map()
  for (const room of visible) {
    if (!groups.has(room.floor)) groups.set(room.floor, [])
    groups.get(room.floor).push(room)
  }
  $('list').replaceChildren(...Array.from(groups, ([floor, rooms]) => floorGroup(floor, rooms)))
  $('details').hidden = !current
  if (current) {
    $('level').textContent = current.floor
    $('name').textContent = current.name
    $('room').parentElement.classList.toggle('long', current.floor.length + current.name.length > 7)
    $('outside').hidden = matches(current)
    choices.value = current.status
    $('note').value = current.note
    $('note').scrollTop = 0
    originalNote = $('note').value
    $('previous').disabled = $('forward').disabled = !visible.some(room => room !== current)
  }
  const previous = ledger.undo && ledger.rooms.find(room => room.id === ledger.undo.id)
  $('undo').disabled = !previous
  $('undo').title = previous ? '復原 ' + previous.floor + ' ' + previous.name : '沒有可復原的修改'
  $('draft').hidden = true
  $('message').textContent = $('empty-message').textContent = ''
  message(feedback)
  showCurrent()
  if (fromList) $('list').querySelector('[aria-pressed=true]')?.focus({preventScroll: true})
}

function persist(feedback) {
  localStorage.setItem(key, JSON.stringify(ledger))
  render(feedback)
}

function dirty() {
  const room = selected()
  return room && (room.status !== choices.value || originalNote !== $('note').value)
}

$('details').oninput = () => {
  $('draft').hidden = !dirty()
  message('')
}

// Bring the note and actions above a phone keyboard together.
function revealEditor() {
  const height = window.visualViewport?.height ?? window.innerHeight
  if (document.activeElement === $('note') && height < 525) {
    $('details').scrollIntoView({block: 'end'})
  }
}
$('note').addEventListener('focus', revealEditor)
window.visualViewport?.addEventListener('resize', revealEditor)

function record() {
  if (!dirty()) return
  const room = selected()
  const {id, status, note} = room
  ledger.undo = {id, status, note}
  room.status = choices.value
  if (originalNote !== $('note').value) room.note = $('note').value
}

$('details').onsubmit = event => {
  event.preventDefault()
  record()
  const room = selected()
  persist('已儲存 ' + room.floor + ' ' + room.name)
}

// Moving to another room gives the inspector a chance to save an unfinished note.
function leave(action, alternate = '捨棄修改', confirm = '儲存並繼續') {
  if (!dirty()) return action()
  const room = selected()
  const dialog = $('changes')
  $('change-title').textContent = room.floor + ' ' + room.name + ' 的修改尚未儲存'
  const save = dialog.querySelector('[value=save]')
  save.hidden = !confirm
  save.textContent = confirm
  dialog.querySelector('[value=discard]').textContent = alternate
  dialog.querySelector('form').onsubmit = event => {
    event.preventDefault()
    const choice = event.submitter.value
    dialog.close()
    if (choice === 'save') {
      record()
      persist()
    }
    if (choice !== 'cancel') action()
  }
  dialog.showModal()
}

function pick(room) {
  ledger.selectedId = room.id
  persist()
  if (window.innerWidth <= 760 && window.innerHeight <= 524) {
    $('details').scrollIntoView({block: 'nearest'})
  }
}

function move(direction) {
  const {rooms} = ledger
  const index = rooms.indexOf(selected())
  for (let i = 1; i < rooms.length; i++) {
    const room = rooms[(index + i * direction + rooms.length) % rooms.length]
    if (matches(room)) return pick(room)
  }
}

$('previous').onclick = () => leave(() => move(-1))
$('forward').onclick = () => leave(() => move(1))

function applyFilters(floor, status) {
  ledger.filters = {floor, status}
  if (!selected() || !matches(selected())) ledger.selectedId = ledger.rooms.find(matches)?.id ?? null
  persist()
}

$('floor').onchange = $('filter').onchange = () => {
  const floor = $('floor').value
  const status = $('filter').value
  if (dirty()) filters()
  leave(() => applyFilters(floor, status))
}
$('reset').onclick = () => leave(() => applyFilters('all', 'all'))

$('undo').onclick = () => leave(() => {
  const room = ledger.rooms.find(item => item.id === ledger.undo.id)
  Object.assign(room, ledger.undo)
  ledger.selectedId = room.id
  ledger.undo = null
  persist('已復原 ' + room.floor + ' ' + room.name)
}, '捨棄修改並復原', '')

$('export').onclick = () => leave(() => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(ledger, null, 2)], {type: 'application/json'}))
  link.download = 'room-ledger.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}, '只匯出已存紀錄', '儲存並匯出')

$('open').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  try {
    const work = JSON.parse(await file.text())
    if (work.format !== key || !Array.isArray(work.rooms) || !work.filters ||
        !work.rooms.every(room => room && statuses.includes(room.status))) throw new Error()
    leave(() => {
      ledger = work
      $('list').scrollTop = 0
      persist('已匯入工作檔')
      window.scrollTo(0, 0)
    }, '捨棄修改並匯入', '')
  } catch {
    message('請選擇巡房工作檔', true)
  }
}
render()
