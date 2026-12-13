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
const narrow = matchMedia('(max-width: 785px)')
const initialPath = ['branches', 0, 'stops', 0, 'books', 0, 'copies']
const format = 'JSONEditor.field-bookmarks/1'
const encode = path => JSON.stringify(path)
const bookmarks = new Map()
let data = sample
let active = initialPath
let group = 'related'
let editor
let loading = false
let valid = true
let removed = null
let messageTimer
let frame
let noteFor
const note = byId('note')

// A path is an ordered list of actual field names and numeric array indices.
// Only the display string escapes punctuation. It never drives a lookup.
function read(path) {
  let value = data
  for (const key of path) {
    if (value === null || typeof value !== 'object'
        || Array.isArray(value) !== (typeof key === 'number')
        || !Object.hasOwn(value, key)) return undefined
    value = value[key]
  }
  return value
}

function pathText(path) {
  let label = ''
  for (const step of path) {
    if (typeof step === 'number') label += '[' + step + ']'
    else if (/^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(step)) label += (label ? '.' : '') + step
    else label += '[' + JSON.stringify(step) + ']'
  }
  return label || '$'
}

function paintPath(target, path) {
  const parts = []
  let previous = ''
  for (let i = 1; i <= path.length; i++) {
    const through = pathText(path.slice(0, i))
    if (i > 1 && typeof path[i-1] === 'string') parts.push(document.createElement('wbr'))
    parts.push(through.slice(previous.length))
    previous = through
  }
  if (!parts.length) parts.push('$')
  target.replaceChildren(...parts)
}

function keyText(path) {
  const key = path.at(-1)
  if (key === undefined) return '根節點'
  return typeof key === 'number' ? '[' + key + ']' : (key || '""')
}

function valueText(value) {
  if (value === undefined) return '欄位已移除'
  if (Array.isArray(value)) return '[' + value.length + ']'
  if (value && typeof value === 'object') return '{' + Object.keys(value).length + '}'
  return JSON.stringify(value)
}

// Prefer names people use to locate a record. Keep indices alongside them.
function contextNames(path) {
  const names = []
  let node = data
  for (const step of path) {
    if (node === null || typeof node !== 'object' || !Object.hasOwn(node, step)) break
    if (!Array.isArray(node)) {
      const key = ['title', 'name', 'label', '名稱', '書名', '站名', 'id']
        .find(k => Object.hasOwn(node, k) && ['number','string'].includes(typeof node[k]) && node[k] !== '')
      if (key) names.push(String(node[key]))
    }
    node = node[step]
  }
  return names
}

function matchingPaths() {
  const field = active.at(-1)
  if (typeof field !== 'string') return []
  const paths = []
  function visit(node, base) {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) node.forEach((child, i) => visit(child, [...base, i]))
    else for (const key of Object.keys(node)) {
      if (field === key) paths.push([...base, key])
      visit(node[key], [...base, key])
    }
  }
  visit(data, [])
  return paths
}

function make(tag, className = '', label = '') {
  const el = document.createElement(tag)
  el.className = className
  el.textContent = label
  return el
}

function paintContext(target, path) {
  const pieces = []
  for (const label of contextNames(path)) {
    if (pieces.length) pieces.push(make('i', '', '›'))
    pieces.push(make('bdi', '', label))
  }
  target.replaceChildren(...pieces)
}

function paintValue(target, value) {
  target.textContent = valid ? valueText(value) : 'JSON 語法錯誤'
  target.dataset.kind = valid ? typeof value : 'undefined'
}

function renderInspector() {
  const id = encode(active)
  const mark = bookmarks.get(id)
  const value = read(active)
  paintContext(byId('context'), active)
  byId('key').textContent = keyText(active)
  paintValue(byId('value'), value)
  paintPath(byId('path'), active)
  const toggle = byId('toggle')
  toggle.classList.toggle('saved', !!mark)
  toggle.disabled = !mark && (!valid || value === undefined || editor.getMode() !== 'tree')
  toggle.querySelector('use').setAttribute('href', mark ? '#i-bookmark' : '#i-add')
  toggle.querySelector('span').textContent = mark ? '移除書籤' : '加入書籤'
  byId('pad').hidden = !mark
  if (noteFor !== id || note.value !== (mark?.note ?? '')) {
    note.value = mark?.note ?? ''
    note.scrollTop = 0
    byId('current').scrollTop = 0
    noteFor = id
  }
  note.setAttribute('aria-label', pathText(active) + ' 的筆記')
  byId('mobile-count').textContent = bookmarks.size
}

function renderList() {
  const isSaved = group === 'marked'
  const relatives = matchingPaths()
  const paths = isSaved ? Array.from(bookmarks.values(), m => m.path) : relatives
  byId('count').textContent = bookmarks.size
  byId('matches').textContent = relatives.length
  byId('marked').setAttribute('aria-pressed', isSaved)
  byId('related').setAttribute('aria-pressed', !isSaved)
  const list = byId('items')
  const focused = list.contains(document.activeElement) ? document.activeElement.dataset.id : null
  const fragment = document.createDocumentFragment()
  let returnTo
  for (const path of paths) {
    const id = encode(path)
    const mark = bookmarks.get(id)
    const row = make('button', 'item')
    row.type = 'button'
    row.dataset.id = id
    if (id === focused) returnTo = row
    if (id === encode(active)) row.setAttribute('aria-current', 'true')
    if (mark) {
      const flag = byId('show-list').querySelector('svg').cloneNode(true)
      flag.setAttribute('class','flag')
      flag.setAttribute('aria-hidden','true')
      row.append(flag)
    }
    const context = make('div', 'context')
    paintContext(context, path)
    const pair = make('div','pair')
    const value = make('bdi')
    paintValue(value, read(path))
    pair.append(make('bdi', '', keyText(path)), make('span', '', ':'), value)
    const location = make('div','path')
    paintPath(location, path)
    row.append(context, pair, location)
    if (mark?.note) row.append(make('span', 'preview',mark.note))
    fragment.append(row)
  }
  if (!paths.length) fragment.append(make('p', '', isSaved
    ? '在 Tree 點選欄位，再按「加入書籤」。'
    : '選取欄位名稱，即可查看文件中同名的欄位。'))
  list.replaceChildren(fragment)
  returnTo?.focus({preventScroll:true})
}

function render() {
  renderInspector()
  renderList()
  markTree()
}

// JSONEditor owns editing, history, native selection and search. Its Tree
// rows carry the node instance, including typed paths after sorting/moving.
function markTree() {
  if (editor?.getMode() !== 'tree') return
  const selected = encode(active)
  for (const row of editor.tbody.rows) {
    if (!row.node?.getPath || row.classList.contains('jsoneditor-append')) continue
    const path = row.node.getPath()
    const id = encode(path)
    row.style.setProperty('--depth',path.length)
    row.toggleAttribute('data-active', id === selected)
    row.toggleAttribute('data-saved', bookmarks.has(id))
  }
}

function reveal(force = false) {
  if (editor.getMode() !== 'tree') return
  const row = editor.tbody.querySelector('tr[data-active]')
  if (!row) return
  const scroller = editor.scrollableContent
  const box = scroller.getBoundingClientRect()
  const item = row.getBoundingClientRect()
  if (force || item.top < box.top || item.bottom > box.bottom)
    scroller.scrollTop += item.top - box.top - (box.height - item.height) * .47
  const target = row.node.dom.value || row.node.dom.field
  if (target) {
    const edge = target.getBoundingClientRect()
    if (edge.right > box.right) scroller.scrollLeft += edge.right - box.right + 8
    else if (edge.left < box.left || force) scroller.scrollLeft = 0
  }
}

function choose(path) {
  if (loading || encode(path) === encode(active)) return
  const changedField = active.at(-1) !== path.at(-1)
  active = path.slice()
  render()
  if (changedField && group === 'related') byId('items').scrollTop = 0
}

function locate(path, center = true) {
  if (!valid) {
    showMessage('請先修正 Code 中的 JSON 語法，再定位欄位。')
    return
  }
  active = path.slice()
  if (editor.getMode() !== 'tree') {
    editor.setMode('tree')
    return
  }
  render()
  const node = read(path) !== undefined && editor.node.findNodeByPath(path)
  if (!node) {
    showMessage('找不到這個位置。可在原路徑還原欄位，或移除書籤。')
    return
  }
  node.expandPathToNode()
  editor._updateTreePath(node.getNodePath())
  editor.navBar.scrollLeft = editor.navBar.scrollWidth
  markTree()
  reveal(center)
  requestAnimationFrame(() => reveal(false))
}

const observer = new MutationObserver(() => {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(markTree)
})

function bindMode() {
  observer.disconnect()
  if (editor.getMode() === 'tree') {
    observer.observe(editor.tbody,{childList:true})
    const search = byId('editor').querySelector('.jsoneditor-search input')
    search.placeholder = '搜尋欄位或值'
    search.setAttribute('aria-label','搜尋欄位或值')
    byId('editor').querySelector('.jsoneditor-refresh').setAttribute('aria-label','搜尋')
  }
}

function readEditor() {
  return editor.getMode() === 'tree' ? editor.get() : JSON.parse(editor.getText())
}

function syncDocument() {
  if (loading || !editor) return
  try {
    data = readEditor()
    valid = true
  } catch {
    valid = false
  }
  render()
}

editor = new JSONEditor(byId('editor'), {
  mode: 'tree', modes: ['tree','code'], history: true, search: true, language: 'en',
  onEvent(node, event) {
    if (!editor || loading || !node.path) return
    if (event.type === 'click' || event.type === 'focus') choose(node.path)
    if (event.type === 'input' || event.type === 'change') {
      queueMicrotask(() => {
        const row = event.target.closest('tr')?.closest('table.jsoneditor-values')?.closest('tr')
        if (row?.node) active = row.node.getPath()
        syncDocument()
      })
    }
  },
  onSelectionChange(start, end) {
    if (start && end && encode(start.path) === encode(end.path)) choose(start.path)
  },
  onModeChange(mode) {
    if (!editor) return
    bindMode()
    if (loading) return
    syncDocument()
    if (mode === 'tree') locate(active)
  },
  onChange: syncDocument,
  onError(error) { showMessage('編輯失敗。' + error.message) }
}, sample)

bindMode()
editor.expandAll()
locate(initialPath, false)
const trackLayout = new ResizeObserver(() => requestAnimationFrame(() => reveal()))
trackLayout.observe(byId('editor'))
trackLayout.observe(byId('key'))

narrow.addEventListener('change', () => {
  if (!narrow.matches) closeSheet()
  closeMenus()
})

byId('toggle').onclick = () => {
  const id = encode(active)
  const mark = bookmarks.get(id)
  clearMessage()
  if (mark) {
    bookmarks.delete(id)
    removed = mark
    showMessage('已移除 ' + keyText(mark.path) + ' 的書籤與筆記。',true)
  } else {
    bookmarks.set(id,{path: active.slice(),note:''})
    group = 'marked'
  }
  render()
  if (!mark) {
    byId('items').scrollTop = byId('items').scrollHeight
    if (!narrow.matches) note.focus({preventScroll:true})
  }
  reveal()
}
note.oninput = () => {
  const mark = bookmarks.get(noteFor)
  if (!mark) return
  mark.note = note.value
  renderList()
}
byId('undo').onclick = () => {
  const mark = removed
  clearMessage()
  if (!mark) return
  bookmarks.set(encode(mark.path),mark)
  group = 'marked'
  locate(mark.path)
  byId('toggle').focus({preventScroll:true})
}
for (const id of ['marked','related']) {
  byId(id).onclick = () => {
    group = id
    renderList()
    byId('items').scrollTop = 0
  }
}
const sheet = byId('sheet')
function closeSheet() {
  if (sheet.open) sheet.close()
  byId('rail').append(byId('library'))
}
byId('show-list').onclick = () => {
  group = bookmarks.size ? 'marked' : 'related'
  sheet.append(byId('library'))
  renderList()
  sheet.showModal()
  byId(group).focus()
}
byId('close').onclick = closeSheet
sheet.addEventListener('cancel', event => { event.preventDefault(); closeSheet() })
sheet.onclick = event => { if (event.target === sheet) closeSheet() }
byId('items').onclick = event => {
  const item = event.target.closest('.item')
  if (!item) return
  if (sheet.open) closeSheet()
  clearMessage()
  locate(JSON.parse(item.dataset.id))
}

function clearMessage() {
  clearTimeout(messageTimer)
  byId('message').hidden = true
  removed = null
}
function showMessage(text, reversible = false) {
  clearTimeout(messageTimer)
  byId('status').textContent = text
  byId('message').hidden = false
  byId('message').classList.toggle('done', reversible)
  byId('undo').hidden = !reversible
  if (reversible) messageTimer = setTimeout(clearMessage,8000)
}
byId('dismiss').onclick = clearMessage

const menus = document.querySelectorAll('.choice')
function closeMenus() { menus.forEach(button => button.setAttribute('aria-expanded','false')) }
menus.forEach(button => {
  button.onclick = () => {
    const opening = button.getAttribute('aria-expanded') !== 'true'
    closeMenus()
    button.setAttribute('aria-expanded',opening)
  }
})
document.addEventListener('pointerdown', e => { if (!e.target.closest('.files')) closeMenus() })
document.addEventListener('focusin', e => { if (!e.target.closest('.files')) closeMenus() })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const open = document.querySelector('.choice[aria-expanded=true]')
    closeMenus()
    open?.focus()
  }
})

function isPath(path) {
  return Array.isArray(path) && path.every(k => typeof k === 'string' || (Number.isInteger(k) && k >= 0))
}
function parseWorkspace(work) {
  if (work?.format !== format || !Object.hasOwn(work,'document') ||
      typeof work.filename !== 'string' || !isPath(work.selection) ||
      !Array.isArray(work.bookmarks) ||
      !work.bookmarks.every(m => isPath(m?.path) && typeof m.note === 'string')) {
    throw new Error('請選擇從「匯出工作檔」下載的 JSON 檔案。')
  }
  return work
}

async function loadFile(input, workspace) {
  const file = input.files[0]
  if (!file) return
  input.value = ''
  clearMessage()
  try {
    const parsed = JSON.parse(await file.text())
    const work = workspace ? parseWorkspace(parsed)
      : {document:parsed, filename:file.name, selection:[], bookmarks:[]}
    loading = true
    editor.set(work.document)
    if (editor.getMode() !== 'tree') editor.setMode('tree')
    data = work.document
    valid = true
    active = work.selection
    bookmarks.clear()
    for (const mark of work.bookmarks) bookmarks.set(encode(mark.path),mark)
    noteFor = null
    group = bookmarks.size ? 'marked' : 'related'
    byId('filename').textContent = work.filename
    byId('filename').title = work.filename
    document.title = work.filename + ' · JSONEditor'
    byId('items').scrollTop = 0
    loading = false
    locate(active)
    byId('items').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
  } catch (error) {
    showMessage((workspace ? '匯入工作檔失敗。' : '載入 JSON 失敗。') + error.message)
  } finally {
    loading = false
  }
}

function download(workspace) {
  closeMenus()
  clearMessage()
  try {
    const latest = readEditor()
    const filename = byId('filename').textContent
    const documentData = workspace ? {
      format, filename, document: latest, selection:active, bookmarks:Array.from(bookmarks.values())
    } : latest
    const content = JSON.stringify(documentData,null,2)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([content], {type:'application/json'}))
    link.download = workspace ? filename.replace(/\.json$/i,'') + '.work.json' : filename
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href),1000)
  } catch (error) {
    showMessage('下載失敗，請先修正 JSON 語法。' + error.message)
  }
}
byId('open').onclick = () => { closeMenus(); byId('file').click() }
byId('import').onclick = () => { closeMenus(); byId('workfile').click() }
byId('file').onchange = event => loadFile(event.target,false)
byId('workfile').onchange = event => loadFile(event.target,true)
byId('download').onclick = () => download(false)
byId('export').onclick = () => download(true)

