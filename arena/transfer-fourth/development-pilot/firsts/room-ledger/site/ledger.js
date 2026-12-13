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
const main = document.querySelector('main')
const mobile = matchMedia('(max-width:840px)')
const statuses = ['待檢', '待修', '完成']
const tones = ['pending', 'repair', 'done']
const icons = ['clock', 'repair', 'check']
const choices = [...$('status').querySelectorAll('input')]
let ledger = JSON.parse(localStorage.getItem(key)) || initial
const selected = () => ledger.rooms.find(room => room.id === ledger.selectedId)
const title = room => room.floor + ' ' + room.name
const drafts = new Map()
const cards = new Map()
let overview = false
let neighbors = []
let boardScroll = 0

function matches(room) {
  const {floor, status} = ledger.filters
  return (floor === 'all' || room.floor === floor) && (status === 'all' || room.status === status)
}
function persist() {
  localStorage.setItem(key, JSON.stringify(ledger))
}
function options(id, items, value, all) {
  $(id).replaceChildren(...items.map(v => new Option(v === 'all' ? all : v, v)))
  $(id).value = value
}
function filters() {
  options('floor', ['all', ...new Set(ledger.rooms.map(room => room.floor))], ledger.filters.floor, '全部樓層')
  options('filter', ['all', ...statuses], ledger.filters.status, '全部狀態')
}
function el(tag, style, value) {
  const node = document.createElement(tag)
  if (style) node.className = style
  if (value != null) node.textContent = value
  return node
}
function icon(id) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const use = document.createElementNS(ns, 'use')
  use.setAttribute('href', '#' + id)
  svg.setAttribute('aria-hidden', 'true')
  svg.append(use)
  return svg
}
function nameStyle(name) {
  if (name.length > 6) return 'text long'
  return /^\d{1,4}$/.test(name) ? '' : 'text'
}
function markDraft(room) {
  const card = cards.get(room.id)
  if (!card) return
  card.classList.toggle('modified', drafts.has(room.id))
  card.setAttribute('aria-description', room.status + (drafts.has(room.id) ? '，尚未儲存' : ''))
}
function makeCard(room) {
  const index = statuses.indexOf(room.status)
  const card = el('button', 'room')
  card.type = 'button'
  card.setAttribute('aria-label', '選取 ' + title(room))
  card.title = title(room) + '　' + room.status + (room.note ? '\n' + room.note : '')
  if (room.id === ledger.selectedId) card.setAttribute('aria-current', 'true')
  const line = el('span', 'room-line')
  const mark = el('span', 'mark ' + tones[index], room.status)
  mark.prepend(icon(icons[index]))
  line.append(el('span','room-floor',room.floor), el('span', 'room-name ' + nameStyle(room.name), room.name), mark)
  card.append(line, el('span','preview',room.note))
  card.onclick = () => pick(room)
  cards.set(room.id, card)
  markDraft(room)
  return card
}
function drawRooms(visible) {
  cards.clear()
  const floors = new Map()
  for (const room of visible) {
    if (!floors.has(room.floor)) floors.set(room.floor, [])
    floors.get(room.floor).push(room)
  }
  const groups = []
  for (const [floor, rooms] of floors) {
    const group = el('section','floor')
    const heading = el('div','floor-head')
    const summary = el('div','summary')
    statuses.forEach((status, i) => {
      const count = rooms.filter(r => r.status === status).length
      if (!count) return
      const item = el('span',tones[i],status + ' ' + count)
      item.prepend(el('i'))
      summary.append(item)
    })
    heading.append(el('h3','',floor), summary)
    const grid = el('div','rooms')
    grid.append(...rooms.map(makeCard))
    group.append(heading, grid)
    groups.push(group)
  }
  $('list').replaceChildren(...groups)
  $('count').textContent = visible.length + ' / ' + ledger.rooms.length + ' 間'
  $('empty').hidden = visible.length !== 0
  $('list').hidden = visible.length === 0
  $('reset').hidden = !ledger.rooms.length
  $('overview').title = '房間總覽　' + $('count').textContent
}

// Keep the file order even if the last saved room has just left the filter.
function nextRooms(room) {
  const here = ledger.rooms.indexOf(room)
  const after = ledger.rooms.slice(here + 1).filter(matches)
  const before = ledger.rooms.slice(0,here).filter(matches)
  return [before.at(-1) || after.at(-1), after[0] || before[0]]
}
function showDetails(room, visible) {
  const value = drafts.get(room.id) || room
  $('level').textContent = room.floor
  $('name').textContent = room.name
  $('name').className = nameStyle(room.name)
  $('room').setAttribute('aria-label', title(room))
  const number = visible.indexOf(room) + 1
  $('position').textContent = number ? number + ' / ' + visible.length : '篩選外'
  $('position').classList.toggle('outside', !number)
  choices.forEach(radio => { radio.checked = radio.value === value.status })
  if ($('note').value !== value.note) $('note').value = value.note
  $('note').scrollTop = 0
  neighbors = nextRooms(room)
  ;['previous','next'].forEach((id, i) => {
    $(id).disabled = !neighbors[i]
    $(id).title = neighbors[i] ? title(neighbors[i]) : '目前沒有其他符合的房間'
  })
}
function notice(text = '', style = '') {
  const mobileBoard = main.classList.contains('board')
  const outside = !selected() || mobileBoard
  const message = outside ? $('board-message') : $('message')
  $('board-message').hidden = !outside || !text
  if (!text && drafts.has(ledger.selectedId)) {
    text = '尚未儲存'
    style = 'dirty'
  }
  message.className = style
  message.textContent = text
}
function render(message = '') {
  const room = selected()
  const visible = ledger.rooms.filter(matches)
  main.classList.toggle('board', mobile.matches && (overview || !room))
  $('overview').hidden = !room
  $('overview').setAttribute('aria-expanded', String(overview))
  $('overview').querySelector('span').textContent = overview ? '返回' : '選房'
  $('overview').querySelector('use').setAttribute('href', overview ? '#back' : '#grid')
  $('details').hidden = !room
  $('choose').hidden = !!room || !visible.length
  drawRooms(visible)
  if (room) showDetails(room, visible)
  const previous = ledger.undo && ledger.rooms.find(r => r.id === ledger.undo.id)
  $('undo').disabled = !previous
  $('undo').title = previous ? '復原 ' + title(previous) : '尚無修改紀錄'
  $('undo').setAttribute('aria-description', $('undo').title)
  notice(message)
  revealRoom()
}
function revealRoom() {
  const card = cards.get(ledger.selectedId)
  if (!card) return
  const list = $('list')
  if (mobile.matches && !main.classList.contains('board')) {
    const box = card.getBoundingClientRect()
    list.scrollLeft += box.left + box.width / 2 - (list.getBoundingClientRect().left + list.clientWidth / 2)
  } else if (!mobile.matches) {
    const bounds = list.getBoundingClientRect()
    const box = card.getBoundingClientRect()
    if (box.bottom > bounds.bottom) list.scrollTop += box.bottom - bounds.bottom + 4
    if (box.top < bounds.top + 45) list.scrollTop -= bounds.top - box.top + 48
  }
}
function focusRoom() {
  if (mobile.matches) window.scrollTo(0, 0)
  const target = selected() ? $('room') : $('floor')
  target.focus({preventScroll:true})
}
function pick(room) {
  if (!room) return
  if (overview) boardScroll = scrollY
  overview = false
  ledger.selectedId = room.id
  persist()
  render()
  focusRoom()
}
function filterRooms() {
  ledger.filters = {floor:$('floor').value, status:$('filter').value}
  if (!selected() || !matches(selected())) ledger.selectedId = ledger.rooms.find(matches)?.id ?? null
  if (!selected()) overview = false
  boardScroll = 0
  persist()
  render()
  if (mobile.matches) window.scrollTo(0,0)
}
$('floor').onchange = $('filter').onchange = filterRooms
$('reset').onclick = () => {
  $('filter').value = $('floor').value = 'all'
  filterRooms()
  focusRoom()
}
$('overview').onclick = () => {
  if (overview) {
    boardScroll = scrollY
    overview = false
    render()
    focusRoom()
  } else {
    overview = true
    render()
    window.scrollTo(0, boardScroll)
    const current = cards.get(ledger.selectedId)
    if (current) {
      current.scrollIntoView({block:'nearest'})
      current.focus({preventScroll:true})
    }
  }
}
matchMedia('(max-height:528px)').addEventListener('change', revealRoom)
mobile.addEventListener('change', () => {
  overview = false
  render()
})
$('previous').onclick = () => pick(neighbors[0])
$('next').onclick = () => pick(neighbors[1])

function updateDraft() {
  const room = selected()
  const status = choices.find(radio => radio.checked).value
  // A status-only save should keep the original line endings and spacing.
  const note = $('note').value === room.note.replace(/\r\n?/g,'\n') ? room.note : $('note').value
  if (status !== room.status || note !== room.note) drafts.set(room.id, {status,note})
  else drafts.delete(room.id)
  markDraft(room)
  notice()
}
$('note').oninput = updateDraft
choices.forEach(radio => radio.onchange = updateDraft)
$('details').onsubmit = event => {
  event.preventDefault()
  const room = selected()
  updateDraft()
  const change = drafts.get(room.id)
  if (change) {
    const {id, status, note} = room
    ledger.undo = {id, status, note}
    Object.assign(room, change)
    drafts.delete(room.id)
  }
  persist()
  render('已儲存 ' + title(room))
  if (mobile.matches && document.activeElement === $('note')) $('save').focus({preventScroll:true})
}
$('undo').onclick = () => {
  const room = ledger.rooms.find(r => r.id === ledger.undo.id)
  Object.assign(room, ledger.undo)
  ledger.selectedId = room.id
  ledger.undo = null
  drafts.delete(room.id)
  overview = false
  persist()
  render('已復原 ' + title(room))
  focusRoom()
}
document.addEventListener('keydown',event => {
  if (event.isComposing) return
  if (event.key === 'Escape' && overview) $('overview').click()
  if (event.ctrlKey || event.metaKey) {
    const keyName = event.key.toLowerCase()
    if (keyName === 's' && selected() && !overview) {
      event.preventDefault()
      $('details').requestSubmit()
    }
    if (keyName === 'z' && !event.shiftKey && event.target !== $('note') && ledger.undo) {
      event.preventDefault()
      $('undo').click()
    }
  }
})
$('export').onclick = () => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(ledger, null, 2)], {type:'application/json'}))
  link.download = 'room-ledger.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  notice(drafts.size ? '已匯出已儲存的紀錄' : '已匯出工作檔')
}
$('open').onclick = () => $('file').click()
$('file').onchange = async event => {
  const file = event.target.files[0]
  if (!file) return
  try {
    const work = JSON.parse(await file.text())
    if (work.format !== key || !Array.isArray(work.rooms) || !work.filters) throw new Error()
    ledger = work
    drafts.clear()
    overview = false
    boardScroll = 0
    persist()
    filters()
    render('已匯入 ' + ledger.rooms.length + ' 間')
    focusRoom()
  } catch {
    notice('請選擇巡房 JSON 工作檔', 'error')
  }
  event.target.value = ''
}
filters()
render()

// Keep the note and its save control in the visible part of a short viewport.
function fitNote() {
  if (document.activeElement !== $('note')) return
  const viewport = window.visualViewport
  const edge = (viewport?.height || innerHeight) + (viewport?.offsetTop || 0)
  const extra = $('save').getBoundingClientRect().bottom + 9 - edge
  if (extra > 0) window.scrollBy(0, Math.min(extra, $('note').getBoundingClientRect().top - 4))
}
$('note').addEventListener('focus', fitNote)
window.visualViewport?.addEventListener('resize', fitNote)
