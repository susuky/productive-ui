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
const small = matchMedia('(max-width: 800px)')
const storageKey = 'bookmobile:work:' + location.pathname.replace(/index\.html$/, '')
const format = 'bookmobile-work-v1'
const samplePath = ['branches', 0, 'stops', 0, 'books', 0, 'copies']
let work = {format, filename: 'bookmobile.json', document: sample, bookmarks: [], selectedPath: samplePath}
let valid = true
let loading = false
let noticeTimer, changeTimer, undoRemoval
let highlighted
let local = false

function notify(text, undo) {
  clearTimeout(noticeTimer)
  undoRemoval = undo
  $('restore').hidden = !undo
  $('message').querySelector('span').textContent = text
  $('message').hidden = false
  noticeTimer = setTimeout(dismiss, undo ? 7000 : 5500)
}
function dismiss() {
  $('message').hidden = true
  undoRemoval = null
}
$('dismiss').onclick = dismiss
$('restore').onclick = () => { undoRemoval?.(); dismiss() }

const validPath = path => Array.isArray(path) && path.every(part =>
  typeof part === 'string' || (Number.isSafeInteger(part) && part >= 0))
const same = (a, b) => a.length === b.length && a.every((part, i) => part === b[i])
const bookmarkFor = path => work.bookmarks.find(item => same(item.path, path))

function readWork(data) {
  if (data?.format !== format || typeof data.filename !== 'string' ||
      !Object.hasOwn(data, 'document') || !validPath(data.selectedPath) ||
      !Array.isArray(data.bookmarks) || !data.bookmarks.every(item =>
        validPath(item?.path) && typeof item.note === 'string')) {
    throw Error('請選擇由「匯出工作檔」產生的 JSON 檔案。')
  }
  return data
}
try {
  const saved = localStorage.getItem(storageKey)
  if (saved) {
    work = readWork(JSON.parse(saved))
    local = true
  }
} catch {
  notify('無法讀取本機進度。請匯入工作檔接續編輯。')
}

function save() {
  if (!valid) return
  try {
    localStorage.setItem(storageKey, JSON.stringify(work))
    local = true
  } catch {
    local = false
  }
  $('saved').textContent = local ? '已存本機' : '請匯出工作檔保存'
  $('saved').classList.toggle('error', !local)
}

// An address uses numbers for array indices and strings for object keys.
function pathLabel(path) {
  return path.reduce((out, part) => {
    if (typeof part === 'number') return out + '[' + part + ']'
    if (/^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(part)) return out + '.' + part
    return out + '[' + JSON.stringify(part) + ']'
  }, '$')
}

function inspect(path) {
  let value = work.document
  const names = []
  for (const part of path) {
    if (value === null || typeof value !== 'object' ||
        Array.isArray(value) !== (typeof part === 'number') || !Object.hasOwn(value, part)) {
      return {missing: true, names}
    }
    if (!Array.isArray(value)) {
      const label = ['title', 'name', '書名', '名稱', 'id'].find(key =>
        key !== part && typeof value[key] === 'string' && value[key].trim())
      if (label) names.push(value[label])
    }
    value = value[part]
  }
  return {value, names}
}

function element(tag, cls, text) {
  const node = document.createElement(tag)
  node.className = cls
  if (text !== undefined) node.textContent = text
  return node
}

function details(path) {
  const result = inspect(path)
  const {value, names} = result
  const last = path.at(-1)
  const key = !path.length ? '$' : typeof last === 'number' ? '[' + last + ']' : last || '""'
  const line = element('div', 'pair')
  line.append(element('b','key',key), element('span','colon',':'))
  const type = result.missing ? 'missing' : value === null ? 'null' : typeof value
  let label
  if (result.missing) label = '欄位已不存在'
  else if (Array.isArray(value)) label = '[' + value.length + ']'
  else if (type === 'object') label = '{' + Object.keys(value).length + '}'
  else label = JSON.stringify(value)
  line.append(element('strong','value ' + type, label))
  const fragment = document.createDocumentFragment()
  fragment.append(line)
  if (names.length) fragment.append(element('div','context', names.join('  ›  ')))
  fragment.append(element('div','path',pathLabel(path)))
  return fragment
}

function renderList() {
  const fragment = document.createDocumentFragment()
  for (const item of work.bookmarks) {
    const button = element('button', 'bookmark')
    button.type = 'button'
    button.title = '在 Tree 定位 ' + pathLabel(item.path)
    if (same(work.selectedPath,item.path)) button.setAttribute('aria-current','true')
    button.append(details(item.path))
    if (item.note) button.append(element('span', 'excerpt', item.note))
    button.onclick = () => {
      if (!syncForAction()) return
      setList(false)
      choose(item.path)
      reveal()
    }
    fragment.append(button)
  }
  $('list').replaceChildren(fragment)
  $('empty').hidden = !!work.bookmarks.length
  document.querySelectorAll('.count').forEach(el => {el.textContent = work.bookmarks.length})
}

function updateNote() {
  const mark = bookmarkFor(work.selectedPath)
  $('note-state').textContent = mark && valid ? (local ? '已存本機' : '請匯出工作檔保存') : ''
  $('note').placeholder = mark ? '寫下這個欄位的筆記…' : '寫下筆記會自動加入書籤'
  if ($('note').value !== (mark?.note ?? '')) $('note').value = mark?.note ?? ''
}

function render() {
  $('filename').textContent = work.filename
  $('filename').title = work.filename
  document.title = work.filename + ' · 書車資料'
  const mark = bookmarkFor(work.selectedPath)
  const missing = inspect(work.selectedPath).missing
  $('info').replaceChildren(details(work.selectedPath))
  $('toggle').classList.toggle('primary', !mark)
  $('toggle').classList.toggle('added', !!mark)
  $('toggle').querySelector('span').textContent = mark ? '移除書籤' : '加入書籤'
  $('toggle').disabled = !valid || (!mark && missing)
  $('locate').disabled = !valid || !!missing
  $('note').disabled = !valid || (!mark && missing)
  updateNote()
  renderList()
  decorateRows()
}

function choose(path) {
  if (!same(path, work.selectedPath)) {
    $('info').scrollTop = 0
    $('note').scrollTop = 0
    work.selectedPath = path.slice()
    save()
    render()
  } else decorateRows()
}

function addBookmark(note) {
  work.bookmarks.push({path: work.selectedPath.slice(), note})
  save()
  render()
}

$('toggle').onclick = () => {
  if (!syncForAction()) return
  const mark = bookmarkFor(work.selectedPath)
  dismiss()
  if (mark) {
    const index = work.bookmarks.indexOf(mark)
    work.bookmarks.splice(index, 1)
    save()
    render()
    notify('已移除書籤及筆記', () => {
      if (!bookmarkFor(mark.path)) work.bookmarks.splice(index, 0, mark)
      save()
      render()
    })
  } else {
    addBookmark('')
    if (!small.matches) $('note').focus()
  }
}
$('note').oninput = () => {
  const mark = bookmarkFor(work.selectedPath)
  const text = $('note').value
  if (!mark) {
    dismiss()
    addBookmark(text)
  } else {
    mark.note = text
    save()
    updateNote()
    renderList()
  }
}

// JSONEditor owns editing, search and history. The bundled Tree node exposes
// its existing row, including rows materialized after a long array is expanded.
function treeNode(path) {
  if (editor.getMode() !== 'tree' || inspect(path).missing) return
  return editor.node?.findNodeByPath(path)
}

let marked = []
function decorateRows() {
  highlighted?.classList.remove('current-row')
  marked.forEach(row => row.classList.remove('marked-row'))
  marked = []
  if (editor.getMode() !== 'tree') return
  highlighted = treeNode(work.selectedPath)?.dom.tr
  highlighted?.classList.add('current-row')
  for (const {path} of work.bookmarks) {
    const row = treeNode(path)?.dom.tr
    if (row) {
      row.classList.add('marked-row')
      marked.push(row)
    }
  }
}

function centerRow() {
  if (!highlighted?.isConnected) return
  const scroll = $('editor').querySelector('div.jsoneditor-tree')
  const row = highlighted.getBoundingClientRect()
  const bounds = scroll.getBoundingClientRect()
  scroll.scrollTop += row.top - bounds.top - (bounds.height - row.height) / 2
  const pair = highlighted.querySelector('table.jsoneditor-values')?.getBoundingClientRect()
  if (pair) scroll.scrollLeft = Math.max(0, scroll.scrollLeft + pair.left - bounds.left - bounds.width / 3)
}

function reveal() {
  if (inspect(work.selectedPath).missing) {
    notify('這個路徑已不存在。可復原文件變更或移除書籤。')
    return
  }
  if (editor.getMode() !== 'tree') {
    editor.setMode('tree')
    return
  }
  const node = treeNode(work.selectedPath)
  if (!node) return
  editor.deselect()
  node.expandPathToNode()
  editor._updateTreePath(node.getNodePath())
  decorateRows()
  centerRow()
}
$('locate').onclick = () => { if (syncForAction()) reveal() }

function readDocument() {
  return editor.getMode() === 'code' ? JSON.parse(editor.getText()) : editor.get()
}

function syncForAction(showMessage = true) {
  clearTimeout(changeTimer)
  changeTimer = null
  if (loading) return false
  try {
    work.document = readDocument()
  } catch {
    valid = false
    $('saved').textContent = 'JSON 格式錯誤'
    $('saved').classList.add('error')
    if (showMessage) notify('JSON 格式錯誤，請先修正 Code 內容。')
    render()
    return false
  }
  if (!valid) dismiss()
  valid = true
  save()
  render()
  return true
}

function changed() {
  if (loading) return
  clearTimeout(changeTimer)
  changeTimer = setTimeout(() => syncForAction(false), 100)
}

const resultsWatcher = new MutationObserver(() => {
  if (document.activeElement.closest('.jsoneditor-search')) followSearch()
})
function toolbar() {
  resultsWatcher.disconnect()
  const actions = {
    'expand-all':'全部展開', 'collapse-all':'全部收合', sort:'排序', transform:'篩選與轉換',
    undo:'復原 (Ctrl+Z)',redo:'重做 (Ctrl+Shift+Z)',modes:'切換 Tree / Code',
    format:'格式化',compact:'壓縮',repair:'修復 JSON',next:'下一筆',previous:'上一筆',refresh:'搜尋'
  }
  for (const [key, label] of Object.entries(actions)) {
    const button = $('editor').querySelector('button.jsoneditor-' + key)
    if (button) {
      button.title = label
      button.setAttribute('aria-label',label)
    }
  }
  const search = $('editor').querySelector('.jsoneditor-search input')
  if (search) {
    search.placeholder = '搜尋欄位或值'
    search.setAttribute('aria-label','搜尋欄位或值')
    const results = $('editor').querySelector('.jsoneditor-results')
    resultsWatcher.observe(results, {childList: true, characterData: true, subtree: true})
  }
}

const editor = new JSONEditor($('editor'), {
  mode: 'tree', modes: ['tree', 'code'], language: 'en', history: true, search: true,
  onError(error) { notify(error.message) },
  onChange: changed,
  onClassName({path}) { return 'depth-' + Math.min(10, path.length) },
  onExpand() { requestAnimationFrame(decorateRows) },
  onEvent(node, event) {
    if (!loading && (event.type === 'focus' || event.type === 'click')) choose(node.path)
  },
  onSelectionChange(start) {
    if (!loading && start?.path) choose(start.path)
  },
  onModeChange(mode) {
    toolbar()
    if (loading) return
    syncForAction(false)
    if (mode === 'tree' && valid && !inspect(work.selectedPath).missing) reveal()
  }
})
editor.set(work.document)

$('editor').addEventListener('input', event => {
  if (event.target.isContentEditable) changed()
})
function followSearch() {
  const node = editor.searchBox?.activeResult?.node
  if (!node) return
  choose(node.getPath())
  editor._updateTreePath(node.getNodePath())
}

$('editor').addEventListener('click', event => {
  if (event.target.closest('.jsoneditor-next, .jsoneditor-previous, .jsoneditor-refresh')) {
    followSearch()
    return
  }
  const row = event.target.closest('table.jsoneditor-tree > tbody > tr')
  if (row?.node?.getPath && !event.target.closest('button')) choose(row.node.getPath())
})
$('editor').addEventListener('keyup', event => {
  if (event.key === 'Enter' && event.target.closest('.jsoneditor-search')) followSearch()
})
window.addEventListener('pagehide', () => {
  if (changeTimer) syncForAction(false)
})

function setList(open) {
  $('show-list').setAttribute('aria-expanded', String(open))
  $('bookmarks').classList.toggle('shown', open)
}
$('show-list').onclick = () => setList(!$('bookmarks').classList.contains('shown'))
$('close-list').onclick = () => {setList(false); $('show-list').focus()}
function closeFileMenus() {
  document.querySelectorAll('nav button[aria-expanded]').forEach(button => {
    button.setAttribute('aria-expanded','false')
  })
}
document.addEventListener('click', event => {
  const trigger = event.target.closest('nav button[aria-expanded]')
  const open = trigger?.getAttribute('aria-expanded') === 'false'
  closeFileMenus()
  if (open) trigger.setAttribute('aria-expanded','true')
  if (!event.target.closest('#show-list, #bookmarks')) setList(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeFileMenus()
    setList(false)
    dismiss()
  }
})

function load(data) {
  setList(false)
  closeFileMenus()
  dismiss()
  loading = true
  clearTimeout(changeTimer)
  try {
    editor.set(data.document)
    if (editor.getMode() !== 'tree') editor.setMode('tree')
    work = data
    valid = true
    save()
  } finally {
    loading = false
  }
  toolbar()
  render()
  if (!inspect(work.selectedPath).missing) reveal()
  $('bookmarks').scrollTop = 0
  $('note').scrollTop = 0
  $('info').scrollTop = 0
  $('info').closest('aside').scrollTop = 0
}

function bindInput(id, inputId, asWork) {
  const input = $(inputId)
  $(id).onclick = () => input.click()
  input.onchange = async () => {
    const file = input.files[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      load(asWork ? readWork(data) : {
        format, filename: file.name, document: data, bookmarks: [], selectedPath: []
      })
    } catch (error) {
      notify(error instanceof SyntaxError ? 'JSON 格式錯誤，請檢查檔案。' : error.message)
    } finally {
      input.value = ''
    }
  }
}
bindInput('open','file',false)
bindInput('import','work-file',true)

function download(asWork) {
  if (!syncForAction()) return
  const content = JSON.stringify(asWork ? work : work.document, null, 2)
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], {type:'application/json'}))
  link.download = asWork ? work.filename.replace(/\.json$/i,'') + '.work.json' : work.filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
$('download').onclick = () => download(false)
$('export').onclick = () => download(true)

toolbar()
if (work.document === sample) editor.expandAll()
if (local) $('saved').textContent = '已存本機'
render()
if (!inspect(work.selectedPath).missing) reveal()
if (work.document === sample && !small.matches) {
  const tree = $('editor').querySelector('div.jsoneditor-tree')
  if (highlighted?.offsetTop < tree.clientHeight - 90) tree.scrollTop = 0
}
small.addEventListener('change', () => { setList(false); closeFileMenus(); centerRow() })
