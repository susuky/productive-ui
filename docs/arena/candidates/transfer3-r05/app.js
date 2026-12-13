'use strict'
const sample = {
  "onDuty": "珮雯",
  "route": "春日巡迴書車 📚",
  "branches": [
    {
      "id": "east",
      "name": "東區",
      "stops": [
        {
          "name": "活動中心",
          "books": [
            {
              "title": "海邊的信",
              "copies": 3,
              "shelf": "03",
              "reserved": false
            },
            {
              "title": "夜班手記",
              "copies": 1,
              "shelf": "04",
              "reserved": true
            }
          ]
        },
        {
          "name": "榕樹公園",
          "books": [
            {
              "title": "青蛙與雨",
              "copies": 6,
              "shelf": "06",
              "reserved": null
            }
          ]
        }
      ]
    },
    {
      "id": "west",
      "name": "西區",
      "stops": [
        {
          "name": "市集",
          "books": [
            {
              "title": "日光",
              "copies": 5,
              "shelf": "02",
              "reserved": true
            }
          ]
        },
        {
          "name": "活動中心",
          "books": [
            {
              "title": "夜班手記",
              "copies": 4,
              "shelf": "4",
              "reserved": false
            },
            {
              "title": "海邊的信",
              "copies": 2,
              "shelf": "08",
              "reserved": null
            }
          ]
        }
      ]
    }
  ],
  "extraStops": [],
  "contact": null
}

const byId = id => document.getElementById(id)
const host = byId('editor')
const note = byId('note')
const drawer = byId('drawer')
const narrow = matchMedia('(max-width: 760px)')
const format = 'bookmobile-work/1'
let bookmarks = []
let selected = {path: ['branches', 0, 'stops', 0, 'books', 0, 'copies']}
let anchors = new WeakMap()
let removal = null
let refreshFrame
let data = sample

const editor = new JSONEditor(host, {
  mode: 'tree',
  modes: ['tree', 'code'],
  language: 'en',
  history: true,
  search: true,
  onError(error) { report(error.message) },
  onEvent(node, event) {
    if (['click', 'focus', 'input'].includes(event.type) &&
        event.target.closest('.jsoneditor-field,.jsoneditor-value,.jsoneditor-readonly,input[type=checkbox]')) {
      choose(node.path)
    }
  },
  onSelectionChange(start, end) {
    if (start && end && same(start.path, end.path)) choose(start.path)
  },
  onModeChange() {
    prepareEditor()
    anchors = new WeakMap()
    if (editor.getMode() === 'tree') reveal(selected.path)
    queueRefresh()
  },
  onChange() { queueRefresh() }
}, sample)

function element(type, className, text) {
  const el = document.createElement(type)
  if (className) el.className = className
  if (text !== undefined) el.textContent = text
  return el
}

function same(a, b) {
  return a.length === b.length && a.every((k, i) => k === b[i])
}

function bookmarkFor(path) {
  return bookmarks.find(mark => same(mark.path, path))
}

function readDocument() {
  return editor.getMode() === 'code' ? JSON.parse(editor.getText()) : editor.get()
}

// Each path keeps numeric array indices distinct from string object keys.
function describe(path) {
  let value = data
  const context = []
  const location = []
  for (const key of path) {
    const part = typeof key === 'number' ? '[' + key + ']' :
      /^[a-zA-Z_$][\w$]*$/.test(key) ? (location.length ? '.' : '') + key :
      '[' + JSON.stringify(key) + ']'
    location.push(part)
    const label = value?.name ?? value?.title ?? value?.label ?? value?.id
    if (typeof label === 'string' && label) context.push(label)
    value = value !== null && typeof value === 'object' &&
      Array.isArray(value) === (typeof key === 'number') && Object.hasOwn(value, key) ? value[key] : undefined
  }
  return {value, context, location}
}

function fieldView(path) {
  const {value, context, location} = describe(path)
  const container = element('div', 'fieldView')
  const row = element('div', 'identity')
  if (context.length) {
    const subject = element('div', 'subject')
    const name = context.pop()
    if (context.length) subject.append(element('span', 'route', context.join('  ›  ')))
    subject.append(element('strong', 'subjectName', name))
    row.append(subject)
  }
  const key = path.at(-1)
  const field = element('div', 'pair')
  const keyName = typeof key === 'number' ? '[' + key + ']' : key === '' ? '""' : key ?? '$'
  const kind = value === null ? 'null' : typeof value
  const display = value === undefined ? '欄位已不存在' : Array.isArray(value) ? '[' + value.length + ']' :
    kind === 'object' ? '{' + Object.keys(value).length + '}' : JSON.stringify(value)
  const readout = element('code', 'val ' + kind, display)
  if (display.length > 7) readout.classList.add('long')
  field.append(element('code', 'key', keyName), readout)
  row.append(field)
  const address = element('code', 'address')
  if (location.length === 0) address.textContent = '$'
  for (const segment of location) {
    address.append(element('span', segment.startsWith('[') ? 'index' : '', segment))
  }
  container.append(row, address)
  return container
}

function choose(path) {
  if (!path || same(path, selected.path)) return
  selected = {path: path.slice()}
  refresh()
}

function queueRefresh() {
  cancelAnimationFrame(refreshFrame)
  refreshFrame = requestAnimationFrame(refresh)
}

// JSONEditor 10.4.3 exposes its tree nodes on the native rows. Keep these
// references inside the live tree so moves and key edits follow the field.
function resolve(record) {
  const root = editor.node
  if (!root) return
  let node = anchors.get(record)
  if (node) {
    const path = node.getPath()
    if (root.findNodeByPath(path) === node) {
      record.path = path
      return node
    }
  }
  node = root.findNodeByPath(record.path)
  if (node && same(node.getPath(), record.path)) {
    anchors.set(record, node)
    return node
  }
}

function paintTree() {
  if (!editor.node) return
  for (const row of host.querySelectorAll('[data-current],[data-saved]')) {
    delete row.dataset.current
    delete row.dataset.saved
  }
  for (const mark of bookmarks) {
    const row = resolve(mark)?.dom.tr
    if (row) row.dataset.saved = ''
  }
  const current = resolve(selected)
  if (current?.dom.tr) current.dom.tr.dataset.current = ''
}

function refresh() {
  try { data = readDocument() }
  catch { return }
  paintTree()
  const mark = bookmarkFor(selected.path)
  const exists = describe(selected.path).value !== undefined
  byId('target').replaceChildren(fieldView(selected.path))
  byId('toggleMark').classList.toggle('marked', !!mark)
  byId('toggleMark').disabled = !mark && !exists
  byId('toggleMark').querySelector('use').setAttribute('href', mark ? '#remove' : '#add')
  byId('toggleMark').querySelector('span').textContent = mark ? '移除書籤' : '加入書籤'
  byId('locate').disabled = !exists
  byId('memo').hidden = !mark
  if (note.value !== (mark?.note ?? '')) note.value = mark?.note ?? ''
  renderList()
}

function renderList() {
  byId('empty').hidden = bookmarks.length > 0
  byId('entries').hidden = !bookmarks.length
  byId('count').textContent = byId('phoneCount').textContent = bookmarks.length
  const list = byId('entries')
  for (const [i, mark] of bookmarks.entries()) {
    let item = list.children[i]
    if (!item) {
      item = element('button', 'entry')
      item.onclick = () => jump(bookmarks[i].path)
      list.append(item)
    }
    item.setAttribute('aria-current', String(same(mark.path, selected.path)))
    item.replaceChildren(fieldView(mark.path))
    if (mark.note) item.append(element('div', 'snippet', mark.note))
  }
  while (list.children.length > bookmarks.length) list.lastChild.remove()
}

function reveal(path) {
  const target = editor.node?.findNodeByPath(path)
  if (!target || !same(target.getPath(), path)) return
  target.expandPathToNode()
  prepareRows()
  editor._updateTreePath(target.getNodePath())
  const scroller = editor.scrollableContent
  const row = target.dom.tr
  if (!row) return
  const box = scroller.getBoundingClientRect()
  const rect = row.getBoundingClientRect()
  scroller.scrollTop += rect.top + rect.height / 2 - box.top - box.height / 2
  const field = target.dom.field ?? target.dom.value
  if (field) {
    const start = field.getBoundingClientRect().left - box.left + scroller.scrollLeft
    scroller.scrollLeft = start > box.width * .6 ? start - 20 : 0
  }
}

function jump(path) {
  try {
    readDocument()
    selected = {path: path.slice()}
    if (drawer.open) drawer.close()
    if (editor.getMode() !== 'tree') editor.setMode('tree')
    refresh()
    reveal(path)
    paintTree()
  } catch (error) {
    report('請先修正 Code 裡的 JSON。' + error.message)
  }
}

function prepareEditor() {
  const search = host.querySelector('.jsoneditor-search')
  if (!search) return
  const input = search.querySelector('input')
  input.placeholder = '搜尋欄位或值'
  input.setAttribute('aria-label', '搜尋欄位或值')
  search.querySelector('.jsoneditor-refresh').setAttribute('aria-label', '重新搜尋')
  const toggle = element('button', 'searchToggle')
  toggle.type = 'button'
  toggle.setAttribute('aria-label', '搜尋')
  toggle.setAttribute('aria-expanded', 'false')
  const setSearch = open => {
    search.classList.toggle('searchOpen', open)
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', open ? '關閉搜尋' : '搜尋')
  }
  toggle.onclick = () => {
    setSearch(!search.classList.contains('searchOpen'))
    if (search.classList.contains('searchOpen')) input.focus()
  }
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape' && search.classList.contains('searchOpen')) {
      setSearch(false)
      toggle.focus()
    }
  })
  input.addEventListener('focus', () => setSearch(true))
  editor.menu.append(toggle)
}

// Reuse the native row geometry, tightening indentation only on small screens.
function prepareRows() {
  if (!editor.node) return
  for (const row of editor.tbody.children) {
    if (!row.node || !row.node.dom || row.node.dom.tr !== row) continue
    const path = row.node.getPath()
    if (!path) continue
    row.style.setProperty('--level', path.length)
    const check = row.querySelector('input[type="checkbox"]')
    if (check) check.setAttribute('aria-label', path.join('.') || '$')
  }
  paintTree()
}

new MutationObserver(changes => {
  if (editor.node && changes.some(c => c.target === editor.tbody)) prepareRows()
}).observe(host, {childList: true, subtree: true})
host.addEventListener('click', event => {
  if (event.target.closest('button, input, [contenteditable], a')) return
  const row = event.target.closest('table.jsoneditor-tree > tbody > tr')
  if (row && row.node?.dom.tr === row) choose(row.node.getPath())
})
host.addEventListener('keydown', event => {
  if (event.key === 'f' && (event.metaKey || event.ctrlKey)) {
    const search = host.querySelector('.jsoneditor-search')
    if (search) search.classList.add('searchOpen')
  }
}, true)

byId('locate').onclick = () => jump(selected.path)
byId('toggleMark').onclick = () => {
  closeFeedback()
  const mark = bookmarkFor(selected.path)
  if (mark) {
    const index = bookmarks.indexOf(mark)
    bookmarks.splice(index, 1)
    removal = {mark, index}
    report('已移除書籤', true)
  } else {
    bookmarks.push({path: selected.path.slice(), note: ''})
  }
  refresh()
  if (!mark) {
    if (!narrow.matches) note.focus({preventScroll:true})
    byId('entries').lastChild.scrollIntoView({block:'nearest'})
    const activeRow = host.querySelector('[data-current]')
    activeRow?.scrollIntoView({block:'nearest',inline:'nearest'})
  }
}
note.addEventListener('input', () => {
  const mark = bookmarkFor(selected.path)
  if (!mark) return
  mark.note = note.value
  const item = byId('entries').children[bookmarks.indexOf(mark)]
  let snippet = item.querySelector('.snippet')
  if (!snippet) {
    snippet = element('div', 'snippet')
    item.append(snippet)
  }
  snippet.textContent = mark.note
})

function closeFeedback() {
  byId('feedback').hidden = true
  removal = null
}

function report(message, undo = false) {
  byId('message').textContent = message
  byId('feedback').hidden = false
  byId('feedback').classList.toggle('removed', undo)
  byId('undoRemoval').hidden = !undo
}
byId('dismiss').onclick = closeFeedback
byId('undoRemoval').onclick = () => {
  const {index, mark} = removal
  bookmarks.splice(index, 0, mark)
  closeFeedback()
  jump(mark.path)
}

function setFiles(open) {
  byId('filesButton').setAttribute('aria-expanded', String(open))
  byId('files').classList.toggle('expanded', open)
}
byId('filesButton').onclick = () => setFiles(!byId('files').classList.contains('expanded'))
document.addEventListener('click', e => {
  if (!e.target.closest('#filesButton')) setFiles(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && byId('files').classList.contains('expanded')) {
    setFiles(false)
    byId('filesButton').focus()
  }
})
function adapt() {
  if (drawer.open) drawer.close()
  setFiles(false)
  const parent = narrow.matches ? drawer : byId('inspector')
  parent.append(byId('collection'))
  editor.aceEditor?.resize()
}
narrow.addEventListener('change', adapt)
byId('showList').onclick = () => drawer.showModal()
byId('closeList').onclick = () => drawer.close()
drawer.onclick = event => {
  if (event.target === drawer) drawer.close()
}

function validPath(path) {
  return Array.isArray(path) && path.every(k => typeof k === 'string' || (Number.isInteger(k) && k >= 0))
}
function checkWork(work) {
  if (work?.format !== format || !Object.hasOwn(work, 'document') || typeof work.filename !== 'string' ||
      !validPath(work.selectedPath) || !Array.isArray(work.bookmarks) ||
      !work.bookmarks.every(m => validPath(m?.path) && typeof m.note === 'string')) {
    throw new Error('請選擇用「匯出工作檔」儲存的 JSON。')
  }
}
function bindFile(button, input, isWork) {
  const file = byId(input)
  byId(button).onclick = () => file.click()
  file.onchange = async () => {
    const chosen = file.files[0]
    if (!chosen) return
    try {
      const content = JSON.parse(await chosen.text())
      if (isWork) checkWork(content)
      const work = isWork ? content : {filename:chosen.name, document:content, bookmarks:[], selectedPath:[]}
      anchors = new WeakMap()
      bookmarks = work.bookmarks
      selected = {path:work.selectedPath}
      byId('filename').textContent = byId('filename').title = work.filename
      editor.set(work.document)
      if (editor.getMode() !== 'tree') editor.setMode('tree')
      closeFeedback()
      refresh()
      reveal(selected.path)
      prepareRows()
      byId('active').scrollTop = 0
      note.scrollTop = 0
    } catch (error) {
      report((isWork ? '匯入工作檔失敗。' : '載入 JSON 失敗。') + error.message)
    } finally { file.value = '' }
  }
}
bindFile('open','file',false)
bindFile('importWork','workFile',true)

function download(asWork) {
  try {
    const documentData = readDocument()
    paintTree()
    const filename = byId('filename').textContent
    const content = asWork ? {format, filename, document:documentData, bookmarks, selectedPath:selected.path} : documentData
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], {type:'application/json'}))
    link.download = asWork ? filename.replace(/\.json$/i, '') + '.work.json' : filename
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    if (!removal) closeFeedback()
  } catch (error) { report('請先修正 JSON，再匯出。' + error.message) }
}
byId('download').onclick = () => download(false)
byId('exportWork').onclick = () => download(true)

adapt()
prepareEditor()
editor.expandAll()
refresh()
reveal(selected.path)
if (editor.scrollableContent.clientHeight >= 450) editor.scrollableContent.scrollTop = 0
