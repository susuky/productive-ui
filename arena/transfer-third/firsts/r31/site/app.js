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

// Paths retain the distinction between an array index and a string key.
const $ = id => document.getElementById(id)
const file = $('file')
const workspaceFile = $('workspace-file')
const filename = $('filename')
const message = $('message')
const rail = $('rail')
const note = $('note')
const narrow = matchMedia('(max-width: 799px)')

let selected = ['branches', 0, 'stops', 0, 'books', 0, 'copies']
let bookmarks = []
let removed = null
let related = true
let content = sample
let peers = []
let changingFile = false
let codeError = false

const editor = new JSONEditor($('editor'), {
  mode: 'tree', modes: ['tree', 'code'], language: 'en', history: true, search: true,
  onError(error) { report(error.message) },
  onModeChange() {
    if (changingFile) return
    configureEditor()
    sync()
    if (editor.getMode() === 'tree') reveal()
  },
  onChange() {
    if (!changingFile) sync()
  }
}, sample)

function report(text = '') {
  message.textContent = text
}
function equal(a, b) {
  return a.length === b.length && a.every((part, index) => part === b[index])
}
function find(path) {
  return bookmarks.find(item => equal(item.path, path))
}
function partName(part, first) {
  if (typeof part === 'number') return '[' + part + ']'
  if (/^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(part)) return (first ? '' : '.') + part
  return '[' + JSON.stringify(part) + ']'
}
function formatPath(path) {
  return path.map((part, index) => partName(part, !index)).join('') || '$'
}
function valueText(value) {
  if (value === undefined) return '欄位已不存在'
  if (Array.isArray(value)) return '[' + value.length + ']'
  if (value !== null && typeof value === 'object') return '{' + Object.keys(value).length + '}'
  return JSON.stringify(value)
}
function labelOf(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return ''
  for (const key of ['title', 'name', 'label', 'id', '書名', '站名', '名稱']) {
    const text = obj[key]
    if (typeof text === 'string' && text.trim()) return text
    if (typeof text === 'number') return String(text)
  }
  return ''
}
function describe(path) {
  let value = content
  const trail = []
  for (const part of path) {
    if (value === null || typeof value !== 'object' ||
        Array.isArray(value) !== (typeof part === 'number') || !Object.hasOwn(value, part)) {
      value = undefined
      break
    }
    const label = labelOf(value)
    if (label && !(value[part] === label && part === path.at(-1))) trail.push(label)
    value = value[part]
  }
  if (labelOf(value)) trail.push(labelOf(value))
  const identity = trail.pop() || ''
  const last = path.at(-1)
  return {
    path: formatPath(path), field: !path.length ? '根節點' :
      typeof last === 'number' ? partName(last) : last || '""',
    identity, trail: trail.join(' › '), value: valueText(value),
    kind: value === undefined ? 'missing' : value === null ? 'null' : typeof value
  }
}

// Related fields make it possible to compare a title across different stops
// without expanding every branch. Always derive their values from JSONEditor.
function sameFields() {
  const name = selected.at(-1)
  const result = []
  if (typeof name !== 'string') return result
  const path = []
  function visit(obj) {
    if (!obj || typeof obj !== 'object') return
    for (const key of Object.keys(obj)) {
      const part = Array.isArray(obj) ? Number(key) : key
      path.push(part)
      if (part === name) result.push(path.slice())
      visit(obj[key])
      path.pop()
    }
  }
  visit(content)
  // Keep matching titles together, in order of first appearance.
  const groups = new Map()
  for (const path of result) {
    const title = describe(path).identity
    if (!groups.has(title)) groups.set(title, [])
    groups.get(title).push(path)
  }
  return Array.from(groups.values()).flat()
}

function makeElement(tag, className, text) {
  const el = document.createElement(tag)
  el.className = className
  if (text !== undefined) el.textContent = text
  return el
}

function paintDetail() {
  const item = find(selected)
  const data = describe(selected)
  $('context').textContent = data.trail
  $('identity').textContent = data.identity
  $('field').textContent = data.field
  $('value').textContent = data.value
  $('value').className = data.kind
  $('path').textContent = data.path
  $('jump').disabled = data.kind === 'missing'
  $('jump').setAttribute('aria-description', '回到 Tree 裡的 ' + data.path)
  $('mark').hidden = !!item
  $('mark').disabled = codeError || data.kind === 'missing'
  $('remove').hidden = !item
  $('notes').hidden = !item
  $('removed').hidden = !removed
  if (note.value !== (item?.note || '')) note.value = item?.note || ''
  rail.classList.toggle('marked', !!item)
  $('total').textContent = $('count').textContent = String(bookmarks.length)
}

function entry(path) {
  const data = describe(path)
  const item = find(path)
  const button = makeElement('button', 'record')
  button.type = 'button'
  if (equal(path, selected)) button.setAttribute('aria-current', 'location')
  button.classList.toggle('pinned', !!item)
  const location = makeElement('span', 'record-body')
  if (data.trail) location.append(makeElement('span', 'trail', data.trail))
  const reading = makeElement('span', 'reading')
  if (data.identity) reading.append(makeElement('strong', '', data.identity))
  reading.append(makeElement('code', 'key', data.field), makeElement('code', 'number-cell ' + data.kind, data.value))
  location.append(reading, makeElement('code', 'record-path', data.path))
  if (item) location.append(makeElement('span', 'preview', item.note))
  button.append(location)
  button.onclick = () => go(path, true)
  return button
}

function paintList() {
  $('related').setAttribute('aria-pressed', String(related))
  $('saved').setAttribute('aria-pressed', String(!related))
  $('matches').textContent = String(peers.length)
  const paths = related ? peers : bookmarks.map(item => item.path)
  const entries = $('entries')
  entries.replaceChildren(...paths.map(entry))
  if (!paths.length) {
    const empty = related ? '在 Tree 選取欄位，查看文件中同名的值。' :
      '在 Tree 選取欄位，再按「加入書籤」。'
    entries.append(makeElement('p', 'empty', empty))
  }
}
function paint() {
  peers = sameFields()
  paintDetail()
  paintList()
  decorateRows()
}

function setList(open) {
  rail.classList.toggle('listing', open)
  $('show-list').setAttribute('aria-expanded', String(open))
}

function choose(path) {
  if (equal(selected, path)) return
  selected = path.slice()
  removed = null
  paint()
  $('entries').scrollTop = 0
}

function readDocument() {
  return editor.getMode() === 'code' ? JSON.parse(editor.getText()) : editor.get()
}
function sync() {
  try {
    content = readDocument()
  } catch {
    codeError = true
    $('mark').disabled = true
    report('JSON 語法有誤。請先在 Code 修正，再定位或匯出。')
    return
  }
  codeError = false
  report()
  paint()
}

// Focus and clicks on native Tree rows both update the selection, including
// array indexes, checkboxes and non-editable object summaries.
function selectRow(event) {
  const row = event.target.closest('table.jsoneditor-tree > tbody > tr')
  const path = row?.node?.getPath?.()
  if (!path || event.target.closest('button.jsoneditor-dragarea')) return
  choose(path)
}
$('editor').addEventListener('focusin', selectRow)
$('editor').addEventListener('click', selectRow)

function decorateRows() {
  if (editor.getMode() !== 'tree') return
  for (const row of editor.tbody.rows) {
    const node = row.node
    const path = node?.getPath?.()
    if (!path) continue
    row.classList.toggle('current-field', equal(selected, path))
    row.classList.toggle('saved-field', !!find(path))
    const tree = node.dom.tree
    if (tree) tree.style.setProperty('--depth', String(path.length))
    const summary = node.type === 'object' && !node.expanded && typeof path.at(-1) === 'number'
      ? labelOf(node.getValue()) : ''
    if (node.dom.value) node.dom.value.dataset.summary = summary
    if (node.dom.checkbox) node.dom.checkbox.setAttribute('aria-label', formatPath(path))
  }
}
const changes = new MutationObserver(decorateRows)
function configureEditor() {
  changes.disconnect()
  if (editor.getMode() !== 'tree') return
  changes.observe(editor.tbody, {childList: true})
  const search = editor.menu.querySelector('.jsoneditor-search input')
  search.placeholder = '搜尋欄位或值'
  search.setAttribute('aria-label', '搜尋欄位或值')
  editor.menu.querySelector('.jsoneditor-refresh').setAttribute('aria-label', '搜尋')
  for (const [name, action] of Object.entries({
    'expand-all':'全部展開', 'collapse-all':'全部收合',
    sort:'排序', transform:'篩選與轉換', undo:'復原', redo:'重做',
    next:'下一筆', previous:'上一筆'
  })) {
    const button = editor.menu.querySelector('.jsoneditor-' + name)
    if (button) button.setAttribute('aria-label', action)
  }
}
function reveal() {
  if (editor.getMode() !== 'tree' || describe(selected).kind === 'missing') return
  const node = editor.node.findNodeByPath(selected)
  if (!node) return
  node.expandPathToNode()
  editor._updateTreePath(node.getNodePath())
  decorateRows()
  const row = node.dom.tr
  row.tabIndex = -1
  row.scrollIntoView({block: 'center', inline: 'nearest'})
  node.dom.value?.scrollIntoView({block: 'nearest', inline: 'nearest'})
  editor.navBar.scrollLeft = editor.navBar.scrollWidth
}
function go(path, focusRow) {
  if (codeError) {
    report('請先修正 Code 裡的 JSON 語法，再回到 Tree。')
    return
  }
  setList(false)
  choose(path)
  if (editor.getMode() !== 'tree') editor.setMode('tree')
  reveal()
  if (describe(path).kind === 'missing') {
    report('這個欄位已不存在。可復原文件的修改，或移除書籤。')
    $('remove').focus({preventScroll:true})
    return
  }
  report()
  if (focusRow) editor.node.findNodeByPath(selected)?.dom.tr.focus({preventScroll: true})
}

$('jump').onclick = () => go(selected, true)
$('mark').onclick = () => {
  if (find(selected) || codeError) return
  bookmarks.push({path: selected.slice(), note: ''})
  removed = null
  related = false
  paint()
  $('entries').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
  note.focus({preventScroll: true})
}
$('remove').onclick = () => {
  const index = bookmarks.findIndex(item => equal(item.path, selected))
  if (index < 0) return
  removed = {index, item: bookmarks.splice(index, 1)[0]}
  paint()
  $('recover').focus({preventScroll: true})
}
$('recover').onclick = () => {
  if (!removed) return
  bookmarks.splice(removed.index, 0, removed.item)
  removed = null
  paint()
  note.focus({preventScroll:true})
}
note.oninput = () => {
  const item = find(selected)
  if (!item) return
  item.note = note.value
  const preview = $('entries').querySelector('[aria-current] .preview')
  if (preview) preview.textContent = item.note
}

$('show-list').onclick = () => {
  related = bookmarks.length === 0 && peers.length > 0
  paintList()
  setList(true)
  $(related ? 'related' : 'saved').focus({preventScroll:true})
}
$('close-list').onclick = () => {
  setList(false)
  $('show-list').focus({preventScroll:true})
}
narrow.addEventListener('change', () => setList(false))
for (const id of ['saved','related']) {
  $(id).onclick = () => {
    related = id === 'related'
    paintList()
    $('entries').scrollTop = 0
  }
}

const workspace = $('workspace')
function fileMenu(open) {
  workspace.classList.toggle('open', open)
  $('workspace-button').setAttribute('aria-expanded', String(open))
}
$('workspace-button').onclick = () => fileMenu(!workspace.classList.contains('open'))
document.addEventListener('click', e => {
  if (!workspace.contains(e.target)) fileMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.isComposing) return
  if (workspace.classList.contains('open')) {
    fileMenu(false)
    $('workspace-button').focus()
  } else if (rail.classList.contains('listing')) $('close-list').click()
})

const fileKind = 'jsoneditor-field-bookmarks'
function validPath(path) {
  return Array.isArray(path) && path.every(key => typeof key === 'string' ||
    (Number.isSafeInteger(key) && key >= 0))
}
function parseWorkspace(value) {
  if (value?.format !== fileKind || value.version !== 1 || !Object.hasOwn(value, 'document')
    || typeof value.filename !== 'string' || !validPath(value.selected)
    || !Array.isArray(value.bookmarks)
    || !value.bookmarks.every(b => b && validPath(b.path) && typeof b.note === 'string')) {
    throw new Error('請選擇由「匯出工作檔」建立的 JSON。一般文件請用「載入 JSON」。')
  }
  return value
}
async function load(input, asWorkspace) {
  const chosen = input.files[0]
  if (!chosen) return
  try {
    const json = JSON.parse(await chosen.text())
    const data = asWorkspace ? parseWorkspace(json) :
      {filename: chosen.name, document: json, selected: [], bookmarks: []}
    changingFile = true
    editor.set(data.document)
    if (editor.getMode() !== 'tree') editor.setMode('tree')
    filename.textContent = filename.title = data.filename
    selected = data.selected
    bookmarks = data.bookmarks
    content = editor.get()
    removed = null
    codeError = false
    related = false
    setList(false)
    report()
    configureEditor()
    paint()
    $('entries').scrollTop = rail.scrollTop = 0
    reveal()
  } catch (error) {
    report(error instanceof SyntaxError ? '載入失敗，請檢查檔案是否為有效的 JSON。' : error.message)
  } finally {
    changingFile = false
    input.value = ''
  }
}
function save(asWorkspace) {
  fileMenu(false)
  try {
    const documentData = readDocument()
    const name = filename.textContent
    const payload = asWorkspace ? {
      format: fileKind, version: 1, filename: name,
      document: documentData, bookmarks, selected
    } : documentData
    const link = document.createElement('a')
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'})
    link.href = URL.createObjectURL(blob)
    link.download = asWorkspace ? name.replace(/\.json$/i, '') + '.work.json' : name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    report()
  } catch (err) {
    report('下載失敗，請先在 Code 修正 JSON 語法。')
  }
}
$('open').onclick = () => file.click()
$('import').onclick = () => {
  fileMenu(false)
  workspaceFile.click()
}
file.onchange = () => load(file, false)
workspaceFile.onchange = () => load(workspaceFile, true)
$('download').onclick = () => save(false)
$('export').onclick = () => save(true)

configureEditor()
paint()
reveal()
if (editor.scrollableContent.clientHeight > 500) editor.scrollableContent.scrollTop = 0
