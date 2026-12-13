const $ = id => document.getElementById(id)
const KEY = 'checkin-desk/v1'
const compact = matchMedia('(max-width: 850px)')
const columns = ['id','name','organization','session','ticket','checkedIn','notes']
let state = JSON.parse(localStorage.getItem(KEY) || 'null')
let notificationTimer
let pending

function store() {
  localStorage.setItem(KEY, JSON.stringify(state))
}

function selected() {
  return state.attendees.find(x => x.id === state.selectedId)
}

function matching(session = state.filters.session) {
  const q = state.filters.query.toLocaleLowerCase()
  return state.attendees.filter(x =>
    (session === 'all' || x.session === session) &&
    [x.name, x.organization, x.ticket].some(v => v.toLocaleLowerCase().includes(q)))
}

function visible(matches = matching()) {
  const { status } = state.filters
  return matches.filter(x => status === 'all' || (status === 'done') === x.checkedIn)
}

function element(tag, className, content) {
  const node = document.createElement(tag)
  node.className = className
  if (content !== undefined) node.textContent = content
  return node
}

function icon(id, size = '') {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const use = document.createElementNS(ns, 'use')
  use.setAttribute('href', '#i-' + id)
  svg.setAttribute('class', 'icon ' + size)
  svg.setAttribute('aria-hidden', 'true')
  svg.append(use)
  return svg
}

function hideNotice() {
  clearTimeout(notificationTimer)
  $('notice').hidden = true
}

function notify(message, reversible = false) {
  hideNotice()
  $('message').textContent = message
  $('reverse').hidden = !reversible
  $('notice').hidden = false
  notificationTimer = setTimeout(hideNotice, 6500)
}

function renderRow(x) {
  const row = element('div', 'row')
  row.dataset.selected = String(x.id === state.selectedId)
  row.dataset.id = x.id
  const open = element('button', 'person-open')
  open.setAttribute('aria-label', [
    '開啟', x.name, x.ticket, x.session, x.organization, x.checkedIn ? '已報到' : '未報到', x.notes
  ].filter(Boolean).join(' '))
  if (x.id === state.selectedId) open.setAttribute('aria-current', 'true')
  const who = element('span', 'who')
  who.append(element('span', 'name', x.name), element('span', 'ticket', x.ticket))
  const info = element('span', 'info')
  info.append(element('span', 'time', x.session), element('span', 'org', x.organization))
  open.append(who, info)
  if (x.notes) {
    const memo = element('span', 'memo')
    memo.append(icon('note', 'small'), element('span', '', x.notes))
    memo.title = x.notes
    open.append(memo)
  }
  open.append(icon('next', 'arrow'))
  open.onclick = event => {
    edit(x)
    if (!compact.matches && event.detail === 0 && selected() === x) $('checked').focus()
  }
  row.append(open)

  if (x.checkedIn) {
    const status = element('span', 'done', '已報到')
    status.prepend(icon('ok'))
    open.append(status)
  } else {
    const arrive = element('button', 'arrive primary', '報到')
    arrive.prepend(icon('tick'))
    arrive.setAttribute('aria-label', '報到 ' + x.name + ' ' + x.ticket)
    arrive.onclick = () => {
      if (!allowDiscard()) return
      const keyboard = arrive.matches(':focus-visible')
      state.selectedId = x.id
      saveChange(x, true, x.notes)
      if (keyboard) {
        const target = document.querySelector('.row[data-selected="true"] .person-open')
        const focus = target || document.querySelector('#status [aria-pressed="true"]')
        focus.focus({preventScroll:true})
      }
    }
    row.append(arrive)
  }
  return row
}

function renderRoster() {
  const matches = matching()
  const current = visible(matches)
  const done = matches.filter(x => x.checkedIn).length
  const counts = { all:matches.length, waiting:matches.length - done, done }
  for (const button of $('status').children) {
    const value = button.dataset.status
    button.setAttribute('aria-pressed', String(value === state.filters.status))
    button.querySelector('span').textContent = counts[value]
  }
  $('clear').hidden = !state.filters.query
  $('matches').textContent = '目前名單 ' + current.length + ' 位來賓'
  $('csv-count').textContent = 'CSV，僅含目前顯示的 ' + current.length + ' 位來賓'
  const rows = document.createDocumentFragment()
  for (const x of current) rows.append(renderRow(x))
  $('rows').replaceChildren(rows)
  $('empty').hidden = current.length > 0
  if (!current.length) renderEmpty()
  $('outside').hidden = current.includes(selected())
}

function renderEmpty() {
  const { query, session, status } = state.filters
  const hiddenMatches = query && (session !== 'all' || status !== 'all') ? matching('all') : []
  const keepQuery = hiddenMatches.length > 0
  let title = state.attendees.length ? '沒有符合條件的來賓' : '活動名單是空的'
  if (keepQuery) {
    title = '篩選範圍外有 ' + hiddenMatches.length + ' 位符合的來賓'
    if (hiddenMatches.length === 1) {
      const x = hiddenMatches[0]
      title = x.name + ' ' + x.ticket + ' · ' + x.session + (x.checkedIn ? '已報到' : '未報到')
    }
  }
  $('empty-title').textContent = title
  $('reset').hidden = !state.attendees.length
  $('reset').textContent = keepQuery ? '解除篩選，查看搜尋結果' : '清除所有篩選'
  $('reset').onclick = () => {
    $('query').value = keepQuery ? query : ''
    $('session').value = 'all'
    filter({session:'all', status:'all', query:$('query').value})
    if (!keepQuery) $('query').focus()
  }
}

function renderEditor() {
  const x = selected()
  $('editor').hidden = !x
  $('select-person').hidden = !!x
  if (!x) return
  $('person').textContent = x.name
  $('ticket').textContent = x.ticket
  $('context').textContent = [x.session, x.organization].join(' · ')
  $('checked').checked = x.checkedIn
  $('notes').value = x.notes
  updateDraft()
}

function render() {
  const total = state.attendees.length
  const checked = state.attendees.filter(x => x.checkedIn).length
  $('summary').replaceChildren('全場已報到 ', element('strong', '', checked), ' / ' + total + ' 人')
  $('progress').max = total || 1
  $('progress').value = checked
  const undoPerson = state.undo && state.attendees.find(x => x.id === state.undo.id)
  $('undo').disabled = !undoPerson
  $('undo-target').textContent = undoPerson ? undoPerson.ticket : ''
  $('undo').title = undoPerson ? '復原上次修改 · ' + undoPerson.name + ' ' + undoPerson.ticket : '目前沒有可復原的修改'
  $('undo').setAttribute('aria-label', $('undo').title)
  renderRoster()
  renderEditor()
}

function showWork() {
  const active = !!(state && (state.event || state.attendees.length))
  $('welcome').hidden = active
  $('desk').hidden = !active
  $('actions').hidden = !active
  const container = active ? $('load-actions') : $('welcome-actions')
  container.append($('import'), $('sample'))
  if (!active) return
  $('event').textContent = state.event || '活動名單'
  document.title = $('event').textContent + ' · 活動報到台'
  const sessions = new Set(['上午', '下午', ...state.attendees.map(x => x.session)])
  if (state.filters.session !== 'all') sessions.add(state.filters.session)
  $('session').replaceChildren(new Option('全部場次', 'all'))
  for (const value of sessions) $('session').add(new Option(value, value))
  $('session').value = state.filters.session
  $('query').value = state.filters.query
  render()
}

function filter(changes) {
  Object.assign(state.filters, changes)
  store()
  renderRoster()
  if ($('rows').getBoundingClientRect().top < $('filters-anchor').offsetHeight) {
    document.querySelector('.roster').scrollIntoView({block:'start'})
  }
}

$('query').oninput = e => filter({ query:e.target.value })
$('query').onkeydown = e => {
  if (e.key === 'Enter') e.target.blur()
}
$('clear').onclick = () => {
  $('query').value = ''
  filter({query:''})
  $('query').focus()
}
$('session').onchange = e => filter({session:e.target.value})
for (const button of $('status').children) {
  button.onclick = () => filter({status:button.dataset.status})
}

// Only explicit saves change a record. Searching leaves the editor draft intact.
function isDirty() {
  const x = selected()
  return !!x && ($('checked').checked !== x.checkedIn || $('notes').value !== x.notes)
}

function updateDraft() {
  const dirty = isDirty()
  $('editor').classList.toggle('dirty', dirty)
  $('save').disabled = !dirty
}

function allowDiscard() {
  return !isDirty() || confirm('要放棄這位來賓尚未儲存的修改嗎？')
}

function edit(x) {
  if (x.id !== state.selectedId) {
    if (!allowDiscard()) return
    state.selectedId = x.id
    store()
    renderEditor()
    for (const row of $('rows').children) {
      const active = row.dataset.id === String(x.id)
      row.dataset.selected = String(active)
      if (active) row.firstElementChild.setAttribute('aria-current', 'true')
      else row.firstElementChild.removeAttribute('aria-current')
    }
    $('outside').hidden = true
  }
  if (compact.matches) {
    hideNotice()
    $('sheet').append($('editor'))
    $('sheet').showModal()
  } else if ($('details').getBoundingClientRect().bottom > window.innerHeight) {
    $('details').scrollIntoView({block:'nearest'})
  }
}

function closeEditor() {
  if ($('sheet').open) {
    $('sheet').close()
    $('details').append($('editor'))
  }
}

$('dismiss').onclick = () => {
  if (!allowDiscard()) return
  closeEditor()
  renderEditor()
}
$('cancel').onclick = () => {
  closeEditor()
  renderEditor()
}
$('sheet').oncancel = e => {
  e.preventDefault()
  $('dismiss').click()
}
$('sheet').onclick = e => {
  if (e.target === $('sheet')) $('dismiss').click()
}
compact.onchange = () => {
  if (!compact.matches) closeEditor()
  else if (state && isDirty()) edit(selected())
}

function saveChange(x, checkedIn, notes) {
  const previous = { checkedIn:x.checkedIn, notes:x.notes }
  if (previous.checkedIn === checkedIn && previous.notes === notes) return
  state.undo = { id:x.id, previous }
  Object.assign(x, {checkedIn, notes})
  store()
  closeEditor()
  render()
  const result = previous.checkedIn === checkedIn ? '已儲存備註' : checkedIn ? '已報到' : '已取消報到'
  notify(x.name + ' ' + x.ticket + ' ' + result, true)
}

$('checked').onchange = updateDraft
$('notes').oninput = updateDraft
$('editor').onsubmit = e => {
  e.preventDefault()
  if (selected()) saveChange(selected(), $('checked').checked, $('notes').value)
}

function undo() {
  if (!state.undo || !allowDiscard()) return
  const x = state.attendees.find(x => x.id === state.undo.id)
  if (!x) return
  Object.assign(x, state.undo.previous)
  state.undo = null
  store()
  render()
  notify('已復原 ' + x.name + ' ' + x.ticket + ' 的修改')
}

$('undo').onclick = $('reverse').onclick = undo
$('hide').onclick = hideNotice

function download(name, value, type) {
  const url = URL.createObjectURL(new Blob([value], {type}))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
  $('menu').close()
}

$('files').onclick = () => {
  hideNotice()
  $('menu').showModal()
}
$('close-menu').onclick = () => $('menu').close()
$('menu').onclick = e => {
  if (e.target === $('menu') && !insideDialog(e)) $('menu').close()
}

function insideDialog(e) {
  const box = e.target.getBoundingClientRect()
  return e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom
}

$('export').onclick = () => download('checkin.json', JSON.stringify(state, null, 2), 'application/json')
$('csv').onclick = () => {
  const quote = value => '"' + String(value).replaceAll('"','""') + '"'
  const records = visible().map(x => columns.map(k => quote(x[k])).join(','))
  download('attendees.csv', [columns.join(','), ...records].join('\r\n'), 'text/csv;charset=utf-8')
}

function openWork(work) {
  if (work?.format !== KEY || typeof work.event !== 'string' || !Array.isArray(work.attendees) ||
      typeof work.filters?.query !== 'string' ||
      work.attendees.some(x => x.id == null || typeof x.checkedIn !== 'boolean' ||
        ['name', 'organization', 'session', 'ticket', 'notes'].some(k => typeof x[k] !== 'string'))) {
    notify('請選擇由報到台下載的活動 JSON 檔')
    return
  }
  pending = work
  if (!$('desk').hidden) {
    $('switch-info').textContent = '開啟「' + work.event + '」（' + work.attendees.length + ' 人）會取代目前的「' + state.event + '」。如要保留進度，請先下載目前活動。'
    $('switch').showModal()
  } else {
    replaceWork()
  }
}

function replaceWork() {
  $('switch').close()
  state = pending
  pending = null
  store()
  showWork()
  window.scrollTo(0,0)
}

$('keep').onclick = () => $('switch').close()
$('replace').onclick = replaceWork
$('import').onclick = () => {
  $('menu').close()
  $('file').click()
}
$('file').onchange = async () => {
  const file = $('file').files[0]
  if (!file) return
  $('file').value = ''
  $('menu').close()
  try {
    openWork(JSON.parse(await file.text()))
  } catch {
    notify('無法讀取活動檔，請選擇有效的 JSON 檔')
  }
}
$('sample').onclick = async () => {
  $('menu').close()
  openWork(await fetch('sample.json').then(r => r.json()))
}
showWork()
