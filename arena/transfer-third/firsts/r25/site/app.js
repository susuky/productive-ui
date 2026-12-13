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

// Store paths as arrays. Object keys such as "0" and "a.b" remain literal.
const $ = id => document.getElementById(id)
const file = $('file')
const workFile = $('work-file')
const filename = $('filename')
const message = $('message')
const panel = document.querySelector('aside')
const toggle = $('bookmarks-toggle')
const note = $('note')
const workFormat = 'JSONEditor-bookmarks/1'
let data = sample
let bookmarks = []
let selectedPath = ['branches', 0, 'stops', 0, 'books', 0, 'copies']
let editor
let markedRows = []
const treeRefs = new WeakMap()

function showError(text = '') {
  message.querySelector('span').textContent = text
  message.hidden = !text
}
message.querySelector('button').onclick = () => showError()

function same(a, b) {
  return a !== null && b !== null && a.length === b.length && a.every((key, i) => key === b[i])
}
function currentBookmark() {
  return bookmarks.find(item => same(item.path, selectedPath))
}
function address(path) {
  return '$' + path.map(key => typeof key === 'string' && /^[A-Za-z_$][\w$]*$/.test(key)
    ? '.' + key : '[' + JSON.stringify(key) + ']').join('')
}
function describe(path) {
  let value = data
  const names = []
  for (const key of path) {
    if (!value || typeof value !== 'object' || Array.isArray(value) !== (typeof key === 'number')
        || !Object.hasOwn(value, key)) {
      value = undefined
      break
    }
    value = value[key]
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const title = [value.title, value.name, value.id].find(label => typeof label === 'string' && label.trim())
      if (title) names.push(title)
    }
  }
  const last = path.at(-1)
  const type = value === undefined ? 'missing' : value === null ? 'null' : typeof value
  let display
  if (type === 'missing') display = '欄位已不存在'
  else if (Array.isArray(value)) display = '[' + value.length + ']'
  else if (type === 'object') display = '{' + Object.keys(value).length + '}'
  else display = JSON.stringify(value)
  return {
    key: !path.length ? '根節點' : typeof last === 'number' ? '[' + last + ']' : last || '""',
    display, type, trail: names.join(' › '), address: address(path)
  }
}
function putPair(field, value, details) {
  field.textContent = details.key
  value.textContent = details.display
  value.dataset.type = details.type
}
function el(tag, cls, text) {
  const item = document.createElement(tag)
  item.className = cls
  if (text !== undefined) item.textContent = text
  return item
}
function drawList() {
  $('count').textContent = $('count-mini').textContent = bookmarks.length
  $('empty').hidden = !!bookmarks.length
  const entries = bookmarks.map(item => {
    const details = describe(item.path)
    const button = el('button', 'entry')
    if (same(item.path, selectedPath)) button.setAttribute('aria-current', 'true')
    const pair = el('span', 'pair')
    const field = el('b', '')
    const value = el('code', '')
    putPair(field, value, details)
    pair.append(field, value)
    button.append(pair, el('span', 'trail', details.trail), el('code', 'address', details.address))
    if (item.note) button.append(el('span', 'preview', item.note))
    button.onclick = () => jump(item.path)
    return button
  })
  $('list').replaceChildren(...entries)
}

// JSONEditor 10.4.3 exposes the original row and breadcrumb navigation through its Tree node.
function treeNode(path) {
  if (!path || editor.getMode() !== 'tree' || describe(path).type === 'missing') return
  return editor.node.findNodeByPath(path)
}
function markTree() {
  for (const row of markedRows) {
    delete row.dataset.current
    delete row.dataset.saved
  }
  markedRows = []
  if (editor.getMode() !== 'tree') return
  function mark(path, tag) {
    const row = treeNode(path)?.dom.tr
    if (row) {
      row.dataset[tag] = ''
      markedRows.push(row)
    }
  }
  mark(selectedPath, 'current')
  for (const item of bookmarks) mark(item.path, 'saved')
}
// Tree preserves node identities through field edits, undo and redo. Work files only store paths.
function followTreeEdits() {
  if (editor.getMode() !== 'tree') return
  for (const item of bookmarks) {
    const node = treeRefs.get(item)
    const path = node?.getPath()
    if (node && editor.node.findNodeByPath(path) === node) item.path = path
    else treeRefs.set(item, treeNode(item.path))
  }
}
function render() {
  followTreeEdits()
  const saved = currentBookmark()
  const details = selectedPath && describe(selectedPath)
  $('selected').hidden = !details
  $('hint').hidden = !!details
  if (details) {
    putPair($('field'), $('value'), details)
    $('context').textContent = details.trail
    $('path').textContent = details.address
  }
  $('bookmark').disabled = !saved && (!details || details.type === 'missing')
  $('bookmark').toggleAttribute('data-active', !!saved)
  $('bookmark').querySelector('span').textContent = saved ? '移除書籤' : '新增書籤'
  $('notes').hidden = !saved
  if (note.value !== (saved?.note || '')) note.value = saved?.note || ''
  drawList()
  markTree()
}
function readDocument() {
  return editor.getMode() === 'code' ? JSON.parse(editor.getText()) : editor.get()
}
function changed() {
  if (!editor) return
  try { data = readDocument() } catch { return }
  render()
}
function setList(open) {
  panel.toggleAttribute('data-open', open)
  toggle.setAttribute('aria-expanded', String(open))
}
function keepVisible(node, center) {
  const cell = node?.dom.value || node?.dom.field
  if (!cell?.isConnected) return
  cell.scrollIntoView({ block: center ? 'center' : 'nearest', inline: 'nearest' })
}
function reveal() {
  const node = treeNode(selectedPath)
  if (node) {
    node.expandPathToNode()
    editor._updateTreePath(node.getNodePath())
  }
  markTree()
  if (node) keepVisible(node, true)
}
function jump(path) {
  setList(false)
  try {
    data = readDocument()
    selectedPath = path
    if (editor.getMode() !== 'tree') editor.setMode('tree')
    render()
    $('inspector').scrollTop = $('selected').scrollTop = note.scrollTop = 0
    reveal()
    showError()
  } catch {
    showError('請先修正 Code 中的 JSON 語法，再回到 Tree。')
  }
}

editor = new JSONEditor($('editor'), {
  mode: 'tree', modes: ['tree', 'code'], language: 'en', history: true, search: true,
  onClassName({ path }) { return 'indent-' + Math.min(path.length, 12) },
  onError(error) { showError(error.message) },
  onEvent({ path }, event) {
    if (!['focus', 'click', 'input', 'change'].includes(event.type)) return
    const previous = selectedPath
    selectedPath = path
    if (same(previous, path) && ['focus', 'click'].includes(event.type)) return
    changed()
    if (!same(previous, path)) {
      $('inspector').scrollTop = $('selected').scrollTop = note.scrollTop = 0
      if (event.type === 'click') keepVisible(treeNode(path), false)
    }
  },
  onChange: changed,
  onExpand() { requestAnimationFrame(markTree) },
  onModeChange(mode) {
    changed()
    if (mode === 'tree') reveal()
    else setList(false)
  }
}, sample)

$('bookmark').onclick = () => {
  if (!selectedPath) return
  const saved = currentBookmark()
  if (saved) bookmarks.splice(bookmarks.indexOf(saved), 1)
  else bookmarks.push({ path: selectedPath.slice(), note: '' })
  render()
  if (!saved) note.focus({ preventScroll: true })
  keepVisible(treeNode(selectedPath), false)
}
note.oninput = () => {
  const saved = currentBookmark()
  if (saved) {
    saved.note = note.value
    drawList()
  }
}
toggle.onclick = () => setList(!panel.hasAttribute('data-open'))
$('close-list').onclick = () => { setList(false); toggle.focus() }

function closeTools(except) {
  document.querySelectorAll('.menu-toggle').forEach(btn => {
    if (btn !== except) btn.setAttribute('aria-expanded', 'false')
  })
}
for (const trigger of document.querySelectorAll('.menu-toggle')) {
  trigger.onclick = () => {
    closeTools(trigger)
    setList(false)
    trigger.setAttribute('aria-expanded', String(trigger.getAttribute('aria-expanded') !== 'true'))
  }
}
document.addEventListener('click', e => {
  if (!e.target.closest('.menu-toggle')) closeTools()
  if (!panel.contains(e.target)) setList(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeTools()
    setList(false)
  }
})


function isPath(path) {
  return Array.isArray(path) && path.every(key => typeof key === 'string' || (Number.isSafeInteger(key) && key >= 0))
}
function unpack(work) {
  if (work?.format !== workFormat || !Object.hasOwn(work, 'document') ||
      typeof work.filename !== 'string' || !work.filename.trim() ||
      !Array.isArray(work.bookmarks) || !(work.selectedPath === null || isPath(work.selectedPath))) {
    throw Error('請選擇由「匯出工作檔」產生的 JSON 工作檔。')
  }
  const seen = new Set()
  for (const item of work.bookmarks) {
    if (!isPath(item?.path) || typeof item.note !== 'string' || seen.has(address(item.path))) {
      throw Error('工作檔的書籤路徑或筆記格式有誤。')
    }
    seen.add(address(item.path))
  }
  return work
}
function choose(input, portable) {
  input.onchange = async () => {
    const chosen = input.files[0]
    if (!chosen) return
    try {
      const content = JSON.parse(await chosen.text())
      const bundle = portable ? unpack(content) : {
        document: content, filename: chosen.name, bookmarks: [], selectedPath: null
      }
      // Replacing the document also replaces the editor's history and saved paths.
      editor.set(bundle.document)
      if (editor.getMode() !== 'tree') editor.setMode('tree')
      data = bundle.document
      bookmarks = bundle.bookmarks
      selectedPath = bundle.selectedPath
      filename.textContent = bundle.filename
      document.title = bundle.filename + ' · JSONEditor'
      setList(false)
      render()
      $('inspector').scrollTop = $('selected').scrollTop = note.scrollTop = $('list').scrollTop = 0
      reveal()
      showError()
    } catch (error) {
      showError((portable ? '匯入工作檔失敗。' : '載入失敗。') +
        (error instanceof SyntaxError ? '請檢查 JSON 語法。' : error.message))
    } finally { input.value = '' }
  }
}
choose(file, false)
choose(workFile, true)
$('open').onclick = () => file.click()
$('import').onclick = () => workFile.click()

function download(portable) {
  try {
    const latest = readDocument()
    const payload = portable ? {
      format: workFormat, filename: filename.textContent, document: latest, bookmarks, selectedPath
    } : latest
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'})
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = portable ? filename.textContent.replace(/\.json$/i, '') + '.work.json' : filename.textContent
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    showError()
  } catch {
    showError('請修正 JSON 語法後再匯出。')
  }
}
$('download').onclick = () => download(false)
$('export').onclick = () => download(true)

render()
reveal()

