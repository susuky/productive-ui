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
const glyphs = ['pending', 'repair', 'done']
const fullName = room => room.floor + ' ' + room.name
const selected = () => ledger.rooms.find(room => room.id === ledger.selectedId)
const matches = room => {
  const {floor, status} = ledger.filters
  return (floor === 'all' || room.floor === floor) && (status === 'all' || room.status === status)
}
const noteText = room => room.note.replace(/\r\n?/g, '\n')

let ledger = initial
let startupNotice = ''
try {
  ledger = JSON.parse(localStorage.getItem(key)) || initial
} catch {
  startupNotice = '無法讀取本機紀錄'
}

function node(tag, className, label) {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (label !== undefined) el.textContent = label
  return el
}

function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#' + id)
  svg.setAttribute('aria-hidden', 'true')
  svg.append(use)
  return svg
}

function options(id, values, allLabel, value) {
  $(id).replaceChildren(new Option(allLabel, 'all'), ...values.map(v => new Option(v, v)))
  $(id).value = value
}

function renderList(visible) {
  const floors = new Map()
  for (const room of visible) {
    if (!floors.has(room.floor)) floors.set(room.floor, [])
    floors.get(room.floor).push(room)
  }
  const sections = []
  for (const [floor, rooms] of floors) {
    const section = node('section', 'level')
    const heading = node('div', 'level-heading')
    heading.append(node('h2', '', floor), node('span', 'line'))
    for (const status of statuses) {
      const total = rooms.filter(r => r.status === status).length
      if (!total) continue
      const stat = node('span', glyphs[statuses.indexOf(status)])
      stat.append(node('span', '', status), node('strong', '', total))
      heading.append(stat)
    }
    const row = node('div', 'rooms')
    for (const room of rooms) {
      const glyph = glyphs[statuses.indexOf(room.status)]
      const btn = node('button', 'pick')
      btn.type = 'button'
      btn.dataset.id = room.id
      btn.setAttribute('aria-label', '選取 ' + fullName(room) + ' ' + room.status)
      btn.setAttribute('aria-pressed', String(room.id === ledger.selectedId))
      const label = node('span', 'condition ' + glyph)
      label.append(icon(glyph), room.status)
      btn.append(node('strong', '', room.name), label)
      if (room.note) {
        const note = icon('note-icon')
        note.classList.add('memo')
        btn.append(note)
      }
      if (room.note) btn.setAttribute('aria-description', room.note)
      btn.title = fullName(room) + ' · ' + room.status + (room.note ? '\n' + room.note : '')
      btn.onclick = () => {
        if (room.id === ledger.selectedId) return
        const keyboard = btn.matches(':focus-visible')
        leaveDraft(() => {
          if (persist({...ledger, selectedId: room.id}) && keyboard) {
            $('list').querySelector('[aria-pressed=true]').focus({preventScroll:true})
          }
        })
      }
      row.append(btn)
    }
    section.append(heading, row)
    sections.push(section)
  }
  $('list').replaceChildren(...sections)
  $('count').textContent = visible.length + ' / ' + ledger.rooms.length + ' 間'
  $('empty').hidden = visible.length > 0
  $('clear').hidden = ledger.rooms.length === 0
}

// Only scroll the register. The editor stays under the user's thumb.
function revealSelected() {
  const btn = $('list').querySelector('[aria-pressed=true]')
  if (!btn) return
  const box = btn.getBoundingClientRect()
  const board = $('board').getBoundingClientRect()
  const heading = btn.closest('.level').querySelector('.level-heading')
  const start = board.top + (getComputedStyle(heading).position === 'sticky' ? heading.offsetHeight : 0)
  if (box.top < start || box.bottom > board.bottom) {
    $('board').scrollTop += (box.top + box.bottom - start - board.bottom) / 2
  }
}

// Keep the register's original ordering when the current room just left a filter.
function neighbor(step) {
  const index = ledger.rooms.findIndex(r => r.id === ledger.selectedId)
  const n = ledger.rooms.length
  for (let offset = 1; offset < n; offset++) {
    const candidate = ledger.rooms[(index + n + step * offset) % n]
    if (matches(candidate)) return candidate
  }
}

function dirty() {
  const room = selected()
  return !!room && (room.status !== $('details').elements.status.value || noteText(room) !== $('note').value)
}

function announce(text = '') {
  const current = selected()
  const outside = current && !matches(current) ? '篩選外' : ''
  $('message').textContent = [text, outside].filter(Boolean).join(' · ')
}

function updateActions() {
  const next = neighbor(1)
  const previous = neighbor(-1)
  const changed = dirty()
  $('previous').disabled = !previous
  $('previous').title = previous ? '上一間 ' + fullName(previous) : '上一間'
  $('previous').setAttribute('aria-label', $('previous').title)
  $('next').disabled = !next
  const action = changed && next ? '儲存並換房' : '下一間'
  $('next-action').textContent = action
  $('next').classList.toggle('advance', changed && !!next)
  $('next-room').textContent = next ? fullName(next) : ''
  $('next').title = next ? action + ' ' + fullName(next) : '下一間'
  $('next').setAttribute('aria-label', $('next').title)
}

function render(message = '') {
  options('floor', [...new Set(ledger.rooms.map(room => room.floor))], '全部樓層', ledger.filters.floor)
  options('filter', statuses, '全部狀態', ledger.filters.status)
  renderList(ledger.rooms.filter(matches))
  const room = selected()
  $('details').classList.toggle('vacant', !room)
  $('room').replaceChildren()
  if (room) {
    $('room').append(node('span', 'floor-tag', room.floor), ' ', node('span', 'name', room.name))
    $('details').elements.status.value = room.status
    $('note').value = room.note
    $('note').scrollTop = 0
    updateActions()
  } else {
    $('room').textContent = ledger.rooms.some(matches) ? '請選擇房間' : '未選取房間'
  }
  const target = ledger.undo && ledger.rooms.find(r => r.id === ledger.undo.id)
  $('undo').disabled = !target
  $('undo-target').textContent = target ? fullName(target) : ''
  $('undo').title = target ? '復原 ' + fullName(target) + ' 的上次修改' : '沒有可復原的修改'
  announce(message)
  revealSelected()
}

// The displayed register advances only after the full v1 write has succeeded.
function persist(work, message) {
  try {
    localStorage.setItem(key, JSON.stringify(work))
  } catch {
    announce('本機寫入失敗，請重試')
    return false
  }
  ledger = work
  render(message)
  return true
}

function leaveDraft(action) {
  if (!dirty()) return action()
  const dialog = $('leave')
  $('leave-title').textContent = fullName(selected())
  dialog.returnValue = 'stay'
  dialog.onclose = () => {
    if (dialog.returnValue === 'discard') action()
  }
  dialog.showModal()
}

function filterBy(floor, status) {
  $('floor').value = ledger.filters.floor
  $('filter').value = ledger.filters.status
  leaveDraft(() => {
    const matchesNew = room => (floor === 'all' || room.floor === floor) && (status === 'all' || room.status === status)
    const room = selected() && matchesNew(selected()) ? selected() : ledger.rooms.find(matchesNew)
    persist({...ledger, filters:{floor, status}, selectedId:room?.id ?? null})
  })
}
$('floor').onchange = $('filter').onchange = () => filterBy($('floor').value, $('filter').value)
$('clear').onclick = () => {
  filterBy('all', 'all')
  $('floor').focus({preventScroll:true})
}

function edit() {
  announce(dirty() ? '尚未儲存' : '')
  updateActions()
}
$('status').onchange = edit
$('note').oninput = edit

function save(nextRoom) {
  const room = selected()
  if (!room) return
  const {id, status, note} = room
  const work = {...ledger, selectedId:nextRoom?.id ?? id}
  if (dirty()) {
    const draft = {
      ...room, status:$('details').elements.status.value,
      note:noteText(room) === $('note').value ? note : $('note').value
    }
    work.rooms = ledger.rooms.map(item => item.id === id ? draft : item)
    work.undo = {id, status, note}
  }
  if (persist(work, nextRoom ? '已存 ' + fullName(room) : '已儲存') && nextRoom && $('next').disabled) {
    $('room').focus({preventScroll:true})
  }
}

$('details').onsubmit = event => {
  event.preventDefault()
  save()
}
$('next').onclick = () => {
  const next = neighbor(1)
  if (!next) return
  if (dirty()) save(next)
  else persist({...ledger, selectedId:next.id})
}
$('previous').onclick = () => leaveDraft(() => {
  const previous = neighbor(-1)
  if (previous) persist({...ledger, selectedId:previous.id})
})
$('undo').onclick = () => leaveDraft(() => {
  const undo = ledger.undo
  if (!undo) return
  const rooms = ledger.rooms.map(r => r.id === undo.id ? {...r, status:undo.status, note:undo.note} : r)
  if (persist({...ledger, rooms, selectedId:undo.id, undo:null}, '已復原')) {
    $('room').focus({preventScroll:true})
  }
})

$('export').onclick = () => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(ledger, null, 2)], {type:'application/json'}))
  link.download = 'room-ledger.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  announce(dirty() ? '僅匯出已存紀錄' : '已匯出 ' + ledger.rooms.length + ' 間')
}

function validWork(work) {
  if (work?.format !== key || !Array.isArray(work.rooms) || !work.filters) return false
  const record = r => r && typeof r.id === 'string' && statuses.includes(r.status) && typeof r.note === 'string'
  const ids = new Set(work.rooms.map(r => r?.id))
  return ids.size === work.rooms.length &&
    work.rooms.every(r => record(r) && typeof r.floor === 'string' && typeof r.name === 'string') &&
    typeof work.filters.floor === 'string' && ['all', ...statuses].includes(work.filters.status) &&
    (work.selectedId === null || ids.has(work.selectedId)) &&
    (work.undo === null || (record(work.undo) && ids.has(work.undo.id)))
}

$('open').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  try {
    const work = JSON.parse(await file.text())
    if (!validWork(work)) throw new Error()
    leaveDraft(() => persist(work, '已匯入'))
  } catch {
    announce('請選擇巡房工作檔')
  }
}

window.addEventListener('resize', () => {
  revealSelected()
  if (document.activeElement === $('note') && innerHeight < 470) {
    $('details').scrollIntoView({block:'end'})
  }
})
render(startupNotice)
