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
const filename = byId('filename')
const message = byId('message')
const note = byId('note')
const tree = byId('editor')
const directory = byId('bookmarks')
const phone = matchMedia('(max-width: 810px)')
const workFormat = 'bookmobile-work'
const pathKey = path => JSON.stringify(path)
const equalPath = (a, b) => pathKey(a) === pathKey(b)
const own = (object, name) => Object.prototype.hasOwnProperty.call(object, name)
const container = value => value !== null && typeof value === 'object'
const leaf = path => path.length === 0 ? '$' : typeof path.at(-1) === 'number'
  ? '[' + path.at(-1) + ']' : path.at(-1) || '""'

function formatPath(path) {
  return path.map((part, i) => {
    if (typeof part === 'number') return '[' + part + ']'
    if (/^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(part)) return (i ? '.' : '') + part
    return '[' + JSON.stringify(part) + ']'
  }).join('') || '$'
}

function labelFor(object) {
  if (!container(object) || Array.isArray(object)) return ''
  for (const key of ['title', 'name', 'label', '書名', '名稱', '站名', 'id']) {
    const value = object[key]
    if ((typeof value === 'string' && value.trim()) || typeof value === 'number') {
      return String(value)
    }
  }
  return ''
}

function describe(doc, path) {
  const names = []
  let value = doc
  for (const key of path) {
    if (!container(value) || Array.isArray(value) !== (typeof key === 'number') || !own(value, key)) {
      return {type: 'missing', context: '', text: '欄位已不存在'}
    }
    const name = labelFor(value)
    if (name) names.push(name)
    value = value[key]
  }
  const name = labelFor(value)
  if (name) names.push(name)
  let text = container(value)
    ? Array.isArray(value) ? '[' + value.length + ']' : '{' + Object.keys(value).length + '}'
    : JSON.stringify(value)
  const type = container(value) ? 'collection' : value === null ? 'null' : typeof value
  return {type, context: names.join(' › '), text}
}

let selected = {path: ['branches', 0, 'stops', 0, 'books', 0, 'copies']}
let bookmarks = []
let doc = sample
let valid = true
let changingFile = false
let currentNote = null
let treeEditEnds = 0

const editor = new JSONEditor(tree, {
  mode: 'tree',
  modes: ['tree', 'code'],
  language: 'en',
  history: true,
  search: true,
  onClassName({path}) { return 'depth-' + Math.min(path.length, 16) },
  onExpand() { paintTree() },
  onNodeName(node) {
    if (node.type === 'object' && typeof node.path.at(-1) === 'number') {
      return labelFor(node.value).slice(0, 48)
    }
  },
  onEvent({path}, event) {
    if (changingFile) return
    if (event.type === 'input' || event.type === 'change') {
      treeEditEnds = performance.now() + editor.node.DEBOUNCE_INTERVAL
    }
    if (['click', 'focus', 'change'].includes(event.type) && !equalPath(path, selected.path)) {
      selectField(path)
    } else if (event.type === 'input' || event.type === 'change') {
      sync()
    }
  },
  onSelectionChange(start, end) {
    if (!changingFile && start && end && equalPath(start.path, end.path)) selectField(start.path)
  },
  onChange() {
    if (!changingFile) sync()
  },
  onModeChange(mode) {
    if (changingFile) return
    decorateToolbar()
    sync()
    if (mode === 'tree') reveal()
  },
  onError(error) { warn('無法讀取目前的 JSON。' + error.message) }
}, sample)

// The bundled Tree writes edit history on a timer. Keep the Tree alive
// for that pending write when the mode menu is used immediately after typing.
tree.addEventListener('click', event => {
  const choice = event.target.closest('button.jsoneditor-type-modes')
  const remaining = treeEditEnds - performance.now()
  if (choice && editor.getMode() === 'tree' && remaining > 0) {
    event.stopImmediatePropagation()
    setTimeout(() => choice.click(), Math.ceil(remaining))
  }
}, true)

function readDocument() {
  return editor.getMode() === 'code' ? JSON.parse(editor.getText()) : editor.get()
}

// JSONEditor keeps a node object when a Tree key is renamed or a row is moved.
function follow(item) {
  if (editor.getMode() !== 'tree') {
    item.node = null
    return
  }
  if (item.node) {
    const nextPath = item.node.getPath()
    if (editor.node.findNodeByPath(nextPath) === item.node) item.path = nextPath
  }
  item.node = editor.node.findNodeByPath(item.path)
}

function sync() {
  try {
    doc = readDocument()
    valid = true
  } catch {
    valid = false
  }
  follow(selected)
  for (const bookmark of bookmarks) follow(bookmark)
  render()
}

function selectField(path) {
  selected = {path: path.slice()}
  sync()
}

function currentBookmark() {
  return bookmarks.find(item => equalPath(item.path, selected.path))
}

function warn(text = '') {
  message.querySelector('span').textContent = text
  message.hidden = !text
}
message.querySelector('button').onclick = () => warn()

function paintTree() {
  if (editor.getMode() !== 'tree') return
  for (const row of tree.querySelectorAll('tr.activeField, tr.savedField')) {
    row.classList.remove('activeField', 'savedField')
  }
  selected.node?.dom.tr?.classList.add('activeField')
  for (const item of bookmarks) item.node?.dom.tr?.classList.add('savedField')
}

function reveal(edit = false) {
  if (!valid) return
  if (editor.getMode() !== 'tree') editor.setMode('tree')
  const node = selected.node
  if (!node || describe(doc, selected.path).type === 'missing') return
  editor.deselect()
  node.expandPathToNode()
  editor._updateTreePath(node.getNodePath())
  if (edit) node.focus('value')
  paintTree()
  const target = node.dom.value || node.dom.tree
  target?.scrollIntoView({block: 'center', inline: 'nearest'})
}

function followSearch() {
  const search = editor.searchBox
  const found = search?.activeResult?.node
  if (!search?.lastText || !found || found === selected.node) return
  selectField(found.getPath())
  editor._updateTreePath(found.getNodePath())
}

const searchResults = new MutationObserver(followSearch)
tree.addEventListener('keyup', event => {
  if (event.key === 'Enter' && event.target.closest('.jsoneditor-search')) followSearch()
})
tree.addEventListener('click', event => {
  if (event.target.closest('.jsoneditor-next, .jsoneditor-previous')) followSearch()
})

function decorateToolbar() {
  searchResults.disconnect()
  const titles = {
    'expand-all':'展開全部', 'collapse-all':'收合全部', 'sort':'排序', 'transform':'篩選與轉換',
    'undo':'復原 (Ctrl+Z)', 'redo':'重做 (Ctrl+Shift+Z)', 'modes':'切換 Tree / Code',
    'next':'下一筆 (Enter)', 'previous':'上一筆 (Shift+Enter)', 'refresh':'重新搜尋'
  }
  for (const [key, title] of Object.entries(titles)) {
    const button = tree.querySelector('.jsoneditor-menu button.jsoneditor-' + key)
    if (button) {
      button.title = title
      button.setAttribute('aria-label', key === 'modes' ? button.textContent + ' ' + title : title)
    }
  }
  const search = tree.querySelector('.jsoneditor-search input')
  if (search) {
    searchResults.observe(editor.searchBox.dom.results, {childList:true})
    search.placeholder = '搜尋欄位或值'
    search.setAttribute('aria-label', '搜尋欄位或值')
  }
}

function render() {
  const item = currentBookmark()
  const info = describe(doc, selected.path)
  const missing = info.type === 'missing'
  const field = byId('field')
  field.textContent = leaf(selected.path)
  field.title = field.textContent
  byId('value').textContent = valid ? info.text : '—'
  byId('value').title = valid ? info.text : ''
  byId('value').className = info.type
  byId('path').textContent = formatPath(selected.path)
  byId('context').textContent = info.context
  const jump = byId('jump')
  jump.disabled = !valid || missing
  jump.title = info.type === 'collection' ? '在 Tree 顯示欄位' : '在 Tree 編輯欄位'
  jump.setAttribute('aria-label', jump.title)
  jump.querySelector('use').setAttribute('href', info.type === 'collection' ? '#locate' : '#edit')
  const toggle = byId('toggle')
  toggle.classList.toggle('saved', !!item)
  toggle.disabled = !item && (missing || !valid)
  toggle.querySelector('span').textContent = item ? '移除書籤' : '加入書籤'
  toggle.querySelector('use').setAttribute('href', item ? '#mark' : '#plusMark')
  byId('issue').hidden = valid
  byId('issue').textContent = valid ? '' : '請先修正 Code 中的 JSON 語法。'
  byId('notes').hidden = !item
  if (currentNote !== item) {
    note.value = item?.note || ''
    byId('noteStatus').textContent = ''
    currentNote = item
  }
  paintTree()
  renderBookmarks()
}

function element(tag, className, text) {
  const el = document.createElement(tag)
  el.className = className
  el.textContent = text
  return el
}

function renderBookmarks() {
  for (const badge of document.querySelectorAll('.count')) badge.textContent = bookmarks.length
  byId('empty').hidden = bookmarks.length > 0
  const rows = document.createDocumentFragment()
  for (const item of bookmarks) {
    const info = describe(doc, item.path)
    const active = equalPath(item.path, selected.path)
    const button = element('button', 'bookmark', '')
    button.setAttribute('aria-current', String(active))
    const line = element('span', 'row', '')
    line.append(element('b', 'key', leaf(item.path)), element('strong', info.type, valid ? info.text : '—'))
    button.append(line)
    if (info.context) button.append(element('span', 'route', info.context))
    button.append(element('span', 'address', formatPath(item.path)))
    if (item.note) button.append(element('span', 'excerpt', item.note))
    button.onclick = () => {
      if (!valid) return warn('請先修正 Code 中的 JSON 語法，再跳轉至書籤。')
      showDirectory(false)
      selectField(item.path)
      reveal()
      directory.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
    }
    rows.append(button)
  }
  directory.replaceChildren(rows)
}

function showDirectory(open) {
  document.body.classList.toggle('listing', open)
  byId('showBookmarks').setAttribute('aria-expanded', String(open))
}

byId('showBookmarks').onclick = () => showDirectory(!document.body.classList.contains('listing'))
byId('closeBookmarks').onclick = () => showDirectory(false)
phone.onchange = () => showDirectory(false)
byId('jump').onclick = () => {
  showDirectory(false)
  reveal(byId('value').className !== 'collection')
}

byId('toggle').onclick = () => {
  sync()
  const item = currentBookmark()
  if (item) {
    bookmarks.splice(bookmarks.indexOf(item), 1)
  } else {
    if (!valid || describe(doc, selected.path).type === 'missing') return
    bookmarks.push({path: selected.path.slice(), note:'', node:selected.node})
  }
  render()
  if (!item) {
    if (!phone.matches) note.focus()
    directory.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
  }
}
note.addEventListener('input', () => {
  currentNote.note = note.value
  byId('noteStatus').textContent = '已更新'
  renderBookmarks()
})

function isPath(path) {
  return Array.isArray(path) && path.every(key => typeof key === 'string' || (Number.isInteger(key) && key >= 0))
}

function parseWork(data) {
  if (!data || data.format !== workFormat || data.version !== 1 ||
      typeof data.filename !== 'string' || !data.filename.trim() ||
      !own(data, 'document') || !isPath(data.selection) || !Array.isArray(data.bookmarks) ||
      !data.bookmarks.every(item => item && isPath(item.path) && typeof item.note === 'string')) {
    throw new Error('工作檔格式不符。純 JSON 文件請用「載入 JSON」。')
  }
  return {filename: data.filename, document: data.document, selection: data.selection,
    bookmarks: data.bookmarks.map(({path, note}) => ({path, note}))}
}

async function openFile(input, work) {
  const file = input.files[0]
  if (!file) return
  input.value = ''
  try {
    const data = JSON.parse((await file.text()).replace(/^\uFEFF/, ''))
    const next = work ? parseWork(data) : {document:data, filename:file.name, selection:[], bookmarks:[]}
    changingFile = true
    editor.set(next.document)
    if (editor.getMode() !== 'tree') editor.setMode('tree')
    doc = next.document
    selected = {path:next.selection}
    bookmarks = next.bookmarks
    filename.textContent = next.filename
    filename.title = next.filename
    showDirectory(false)
    warn()
    decorateToolbar()
    sync()
    reveal()
  } catch (error) {
    warn((work ? '匯入失敗。' : '載入失敗。') + error.message)
  } finally {
    changingFile = false
  }
}

function download(work) {
  sync()
  if (!valid) return warn('請先修正 JSON 語法，再下載或匯出。')
  const data = work ? {
    format:workFormat, version:1, filename:filename.textContent, document:doc,
    bookmarks:bookmarks.map(({path, note}) => ({path, note})), selection:selected.path
  } : doc
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}))
  link.download = work ? filename.textContent.replace(/\.json$/i, '') + '.work.json' : filename.textContent
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  warn()
}

byId('open').onclick = () => byId('file').click()
byId('file').onchange = event => openFile(event.target, false)
byId('import').onclick = () => byId('workFile').click()
byId('workFile').onchange = event => openFile(event.target, true)
byId('download').onclick = () => download(false)
byId('export').onclick = () => download(true)

function closeMenus() {
  for (const button of document.querySelectorAll('.trigger')) button.setAttribute('aria-expanded', 'false')
}
document.addEventListener('click', event => {
  const trigger = event.target.closest('.trigger')
  const closed = trigger?.getAttribute('aria-expanded') === 'false'
  closeMenus()
  if (closed) trigger.setAttribute('aria-expanded', 'true')
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeMenus()
    showDirectory(false)
  }
})

editor.expandAll()
decorateToolbar()
sync()
reveal()
if (!phone.matches && editor.scrollableContent.clientHeight > selected.node.dom.tr.offsetTop + 60) {
  editor.scrollableContent.scrollTop = 0
}
