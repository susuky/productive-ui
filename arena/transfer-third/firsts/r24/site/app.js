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

const $ = id => document.getElementById(id)
const panel = $('inspector')
const target = $('target')
const note = $('note')
const toggle = $('toggle')
const list = $('bookmarks')
const compact = matchMedia('(max-width:780px)')
const fileFormat = 'jsoneditor-bookmarks'
const initialPath = ['branches', 0, 'stops', 0, 'books', 0, 'copies']
let selectedPath = initialPath
let bookmarks = []
let data = sample
let valid = true
let loading = false
let treeEditUntil = 0

const editor = new JSONEditor($('editor'), {
  mode: 'tree',
  modes: ['tree', 'code'],
  language: 'en',
  history: true,
  search: true,
  onChange() {
    if (loading) return
    try {
      data = readDocument()
      valid = true
      clearError()
    } catch { valid = false }
    render()
  },
  onModeChange() {
    if (loading) return
    setupMode()
    if (editor.getMode() === 'tree') {
      data = readDocument()
      valid = true
      reveal(false)
    }
    render()
  },
  onError(error) { showError('請修正 JSON 格式。' + error.message) }
}, sample)

function readDocument() {
  return editor.getMode() === 'code' ? JSON.parse(editor.getText()) : editor.get()
}

function showError(text) {
  $('message').querySelector('span').textContent = text
  $('message').hidden = false
}

function clearError() {
  $('message').hidden = true
}

$('message').querySelector('button').onclick = clearError

// Numeric array indices stay distinct from object keys such as "0" and "a.b".
function samePath(a, b) {
  return a.length === b.length && a.every((part, i) => part === b[i])
}

function valueAt(path) {
  let value = data
  for (const part of path) {
    if (value === null || typeof value !== 'object' ||
        Array.isArray(value) !== (typeof part === 'number') ||
        !Object.hasOwn(value, part)) return undefined
    value = value[part]
  }
  return value
}

function selectedBookmark() {
  return bookmarks.find(item => samePath(item.path, selectedPath))
}

function span(className, value) {
  const node = document.createElement('span')
  node.className = className
  if (value !== undefined) node.textContent = value
  return node
}

function pathText(path) {
  const line = span('path')
  if (!path.length) line.textContent = '$'
  path.forEach((part, i) => {
    if (typeof part === 'number') {
      line.append(span('idx', '[' + part + ']'))
    } else {
      const usual = /^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(part)
      line.append(usual ? (i ? '.' : '') + part : '[' + JSON.stringify(part) + ']')
    }
  })
  return line
}

// Draw labels from the record at each level, keeping the full structural address.
function labelsFor(path) {
  const names = []
  let parent = data
  for (const part of path) {
    if (!parent || typeof parent !== 'object') break
    if (!Array.isArray(parent)) {
      const key = ['title', 'name', 'label', 'id'].find(k =>
        k !== part && (typeof parent[k] === 'string' && parent[k].trim() || typeof parent[k] === 'number'))
      if (key) names.push(String(parent[key]))
    }
    parent = parent[part]
  }
  return names
}

function displayValue(value) {
  if (!valid) return '請修正 JSON'
  if (value === undefined) return '欄位已移除'
  if (Array.isArray(value)) return '[' + value.length + ']'
  if (value !== null && typeof value === 'object') return '{' + Object.keys(value).length + '}'
  return JSON.stringify(value)
}

function drawField(host, path) {
  const value = valueAt(path)
  const labels = labelsFor(path)
  const subject = labels.pop()
  const key = path.length ? path.at(-1) : '$'
  const identity = span('identity')
  labels.forEach((label, i) => {
    if (i) identity.append(span('separator', '›'))
    identity.append(label)
  })
  const headline = span('headline')
  if (subject) headline.append(span('subject', subject))
  const datum = span('datum')
  datum.append(
    span('data-key', typeof key === 'number' ? '[' + key + ']' : key || '""'),
    span('data-value' + (valid && typeof value === 'number' ? ' numeric' : ''), displayValue(value))
  )
  headline.append(datum)
  host.classList.toggle('missing', value === undefined || !valid)
  host.replaceChildren(identity, headline)
  if (path.length) host.append(pathText(path))
}

function renderCurrent() {
  const mark = selectedBookmark()
  const present = valueAt(selectedPath) !== undefined && valid
  drawField(target, selectedPath)
  target.disabled = !present
  toggle.disabled = !mark && !present
  toggle.classList.toggle('marked', !!mark)
  toggle.classList.toggle('primary', !mark)
  toggle.querySelector('span').textContent = mark ? '移除書籤' : '加入書籤'
  $('note-area').hidden = !mark
  const value = mark ? mark.note : ''
  if (note.value !== value) note.value = value
}

function renderList() {
  document.querySelectorAll('.count').forEach(counter => counter.textContent = bookmarks.length)
  $('empty').hidden = bookmarks.length > 0
  const rows = bookmarks.map(mark => {
    const item = document.createElement('button')
    item.className = 'bookmark'
    drawField(item, mark.path)
    if (samePath(mark.path, selectedPath)) item.setAttribute('aria-current', 'true')
    item.append(span('preview', mark.note))
    item.onclick = () => jump(mark.path)
    return item
  })
  list.replaceChildren(...rows)
}

function render() {
  renderCurrent()
  renderList()
  decorateTree()
}

// Work with JSONEditor's own tree rows. The editor owns all edits, history and focus.
const rowSelector = 'table.jsoneditor-tree > tbody > tr'
function decorateTree() {
  if (editor.getMode() !== 'tree') return
  for (const row of $('editor').querySelectorAll(rowSelector)) {
    if (!row.node?.getPath) continue
    const path = row.node.getPath()
    if (!path) continue
    if (row.style.getPropertyValue('--depth') !== String(path.length)) {
      row.style.setProperty('--depth', path.length)
    }
    row.toggleAttribute('data-active', samePath(path, selectedPath))
    row.toggleAttribute('data-saved', bookmarks.some(mark => samePath(mark.path, path)))
  }
}

function setupMode() {
  const input = $('editor').querySelector('.jsoneditor-search input')
  if (input) {
    input.placeholder = '搜尋'
    input.setAttribute('aria-label', '搜尋欄位與值')
    $('editor').querySelector('.jsoneditor-refresh').setAttribute('aria-label', '搜尋')
  }
}

function selectRow(event) {
  const row = event.target.closest(rowSelector)
  if (!row?.node?.getPath || event.target.closest('button')) return
  const path = row.node.getPath()
  if (!path || samePath(path, selectedPath)) return
  selectedPath = path
  panel.scrollTop = 0
  renderCurrent()
  for (const [i, item] of Array.from(list.children).entries()) {
    if (samePath(bookmarks[i].path, selectedPath)) item.setAttribute('aria-current', 'true')
    else item.removeAttribute('aria-current')
  }
  decorateTree()
}

// The editor records a Tree undo entry after its input debounce. Finish it before
// replacing the underlying nodes, so it stays attached to the correct document.
$('editor').addEventListener('input', event => {
  if (event.target.closest(rowSelector)) {
    treeEditUntil = performance.now() + editor.node.DEBOUNCE_INTERVAL
  }
})
$('editor').addEventListener('focusin', selectRow)
$('editor').addEventListener('click', selectRow)

const treeObserver = new MutationObserver(changes => {
  if (changes.some(change => change.target.nodeName === 'TBODY' ||
      [...change.addedNodes].some(n => n.nodeName === 'TABLE'))) decorateTree()
})
treeObserver.observe($('editor'), {childList:true, subtree:true})

function reveal(select, edit = false) {
  if (valueAt(selectedPath) === undefined) return
  if (selectedPath.length) {
    editor.expand({path:selectedPath.slice(0, -1), isExpand:true, recursive:false, withPath:true})
  }
  // A native multiselection starts dragging on mousedown, including at the root.
  // Keep the current row marked and leave its value ready for a single tap.
  if (select) editor.deselect()
  const node = editor.node.findNodeByPath(selectedPath)
  node?.expandPathToNode()
  if (!node?.dom?.tr) return
  editor._updateTreePath(node.getNodePath())
  if (edit && node.dom.value?.isContentEditable) node.focus('value')
  node.dom.tr.scrollIntoView({block:'center', inline:'nearest'})
}

function showList(open) {
  $('workspace').classList.toggle('showing', open)
  $('show-list').setAttribute('aria-expanded', String(open))
  if (open) list.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
}

function jump(path, edit = false) {
  try {
    data = readDocument()
  } catch (e) {
    showError('請先修正 Code 的 JSON 格式。' + e.message)
    showList(false)
    return
  }
  valid = true
  clearError()
  selectedPath = path
  showList(false)
  panel.scrollTop = 0
  if (editor.getMode() !== 'tree') editor.setMode('tree')
  renderCurrent()
  for (const [i, el] of Array.from(list.children).entries()) {
    if (samePath(bookmarks[i].path, path)) el.setAttribute('aria-current','true')
    else el.removeAttribute('aria-current')
  }
  reveal(true, edit)
  decorateTree()
}

$('show-list').onclick = () => showList(!$('workspace').classList.contains('showing'))
compact.addEventListener('change', () => showList(false))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('workspace').classList.contains('showing')) {
    showList(false)
    $('show-list').focus()
  }
})
target.onclick = () => jump(selectedPath, true)

toggle.onclick = () => {
  const mark = selectedBookmark()
  if (mark) {
    bookmarks.splice(bookmarks.indexOf(mark), 1)
    $('status').textContent = '已移除書籤'
  } else {
    bookmarks.push({path:[...selectedPath], note:''})
    $('status').textContent = '已加入書籤，可直接寫筆記'
  }
  render()
  if (!mark) {
    showList(false)
    note.focus({preventScroll:true})
    note.scrollIntoView({block:'nearest'})
  }
}

note.oninput = () => {
  const mark = selectedBookmark()
  if (!mark) return
  mark.note = note.value
  list.children[bookmarks.indexOf(mark)].querySelector('.preview').textContent = mark.note
}

function isPath(path) {
  return Array.isArray(path) && path.every(key =>
    typeof key === 'string' || (Number.isSafeInteger(key) && key >= 0))
}

function readWork(work) {
  if (work?.format !== fileFormat || work.version !== 1 || !Object.hasOwn(work, 'document') ||
      typeof work.filename !== 'string' || !isPath(work.selectedPath) ||
      !Array.isArray(work.bookmarks) ||
      !work.bookmarks.every(mark => isPath(mark?.path) && typeof mark.note === 'string')) {
    throw new Error('請選擇由「匯出工作檔」下載的 JSON 工作檔。')
  }
  return work
}

function openDocument(work) {
  loading = true
  try {
    editor.set(work.document)
    if (editor.getMode() !== 'tree') editor.setMode('tree')
    $('filename').textContent = work.filename
    $('filename').title = work.filename
    data = work.document
    bookmarks = work.bookmarks
    selectedPath = work.selectedPath
    valid = true
    showList(false)
    clearError()
    panel.scrollTop = 0
    list.scrollTop = 0
    setupMode()
    render()
    reveal(true)
    decorateTree()
  } finally { loading = false }
}

function fileAction(button, input, asWork) {
  $(button).onclick = () => $(input).click()
  $(input).onchange = async event => {
    const chosen = event.target.files[0]
    if (!chosen) return
    try {
      const content = JSON.parse((await chosen.text()).replace(/^\uFEFF/, ''))
      const remaining = treeEditUntil - performance.now()
      if (remaining > 0) await new Promise(resolve => setTimeout(resolve, Math.ceil(remaining)))
      openDocument(asWork ? readWork(content) : {
        document: content, filename: chosen.name, selectedPath: [], bookmarks: []
      })
    } catch (error) {
      showError((asWork ? '工作檔匯入失敗。' : '載入 JSON 失敗。') + error.message)
    } finally { event.target.value = '' }
  }
}

fileAction('open', 'file', false)
fileAction('import', 'work-file', true)

function download(asWork) {
  try {
    const filename = $('filename').textContent
    const latest = readDocument()
    const content = asWork ? {
      format: fileFormat, version: 1, filename, document: latest,
      bookmarks: bookmarks.map(({path, note}) => ({path, note})), selectedPath
    } : latest
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], {type:'application/json'}))
    link.download = asWork ? filename.replace(/\.json$/i, '') + '.work.json' : filename
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    clearError()
  } catch (error) {
    showError('請先修正 JSON 格式，再下載。' + error.message)
  }
}

$('download').onclick = () => download(false)
$('export').onclick = () => download(true)
setupMode()
render()
reveal(false)
decorateTree()
