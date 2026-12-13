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

// The editor owns the document. Paths retain numeric array positions and string keys.
const $ = id => document.getElementById(id)
const phone = matchMedia('(max-width: 860px)')
const format = 'jsoneditor-bookmarks-v1'
let bookmarks = []
let current = null
let removed = null
let activeNote = null
let highlighted = []
let updateFrame
let lastDocument = sample

function equal(a, b) {
  return a && b && a.length === b.length && a.every((part, i) => part === b[i])
}

function at(data, path) {
  for (const part of path) {
    if (data === null || typeof data !== 'object' || !Object.hasOwn(data, part) ||
        Array.isArray(data) !== (typeof part === 'number')) return undefined
    data = data[part]
  }
  return data
}

function pathText(path) {
  return '$' + path.map(part => {
    if (typeof part === 'number') return '[' + part + ']'
    return /^[A-Za-z_$][\w$]*$/.test(part) ? '.' + part : '[' + JSON.stringify(part) + ']'
  }).join('')
}

function describe(data, path) {
  const value = at(data, path)
  const key = path.at(-1)
  const field = typeof key === 'number' ? '[' + key + ']' : key === undefined ? '$' : key || '""'
  const type = value === undefined ? 'missing' : value === null ? 'null' : typeof value
  let label
  if (type === 'missing') label = '欄位已移除'
  else if (Array.isArray(value)) label = '[' + value.length + ']'
  else if (type === 'object') label = '{' + Object.keys(value).length + '}'
  else label = JSON.stringify(value)

  const names = []
  let parent = data
  for (const part of path) {
    if (parent == null) break
    if (typeof parent === 'object' && !Array.isArray(parent)) {
      const id = parent.title ?? parent.name ?? parent.id
      if ((typeof id === 'string' && id.length) || typeof id === 'number') names.push(String(id))
    }
    parent = parent[part]
  }
  return { field, type, label, names, address: pathText(path) }
}

function showError(text = '') {
  $('error').hidden = !text
  $('message').textContent = text
}

function element(tag, className, text) {
  const el = document.createElement(tag)
  if (className) el.className = className
  if (text !== undefined) el.textContent = text
  return el
}

function drawList() {
  $('count').textContent = bookmarks.length
  $('empty').hidden = bookmarks.length > 0
  const items = bookmarks.map(mark => {
    const { field, type, label, names, address } = describe(lastDocument, mark.path)
    const button = element('button', 'item')
    button.setAttribute('aria-current', String(!!equal(current?.path, mark.path)))
    const name = element('span', 'identity')
    if (names.length > 1) name.append(element('small', '', names.slice(0, -1).join(' › ')))
    name.append(names.at(-1) || field)
    const amount = element('span', 'amount')
    if (names.length) amount.append(element('small', '', field))
    const number = element('strong', '', label)
    number.dataset.type = type
    amount.append(number)
    const preview = element('span', 'preview', mark.note)
    preview.hidden = !mark.note
    button.append(name, amount, element('span', 'path', address), preview)
    button.onclick = () => jump(mark.path)
    return button
  })
  $('list').replaceChildren(...items)
}

function drawSelection() {
  const mark = current && bookmarks.find(item => equal(item.path, current.path))
  $('selected').hidden = !current
  $('draft').hidden = !mark
  if (activeNote !== mark) {
    activeNote = mark
    $('note').value = mark?.note ?? ''
    $('note').scrollTop = 0
    $('selected').scrollTop = 0
  }
  if (!current) return
  const {field, type, label, names, address} = describe(lastDocument, current.path)
  $('key').textContent = field
  $('value').textContent = label
  $('value').dataset.type = type
  $('context').textContent = names.join(' › ')
  $('location').textContent = address
  $('bookmark').hidden = !mark && (type === 'missing' || editor.getMode() !== 'tree')
  $('bookmark').setAttribute('aria-pressed', String(!!mark))
  $('bookmark').querySelector('span').textContent = mark ? '移除書籤' :
    equal(removed?.mark.path, current.path) ? '復原移除' : '加入書籤'
}

// JSONEditor 10.4.3 retains Tree nodes across edits. Keep the path in step
// when a field is renamed or its parent moves, then serialize only the path.
function resolve(record) {
  const node = record.node
  if (node && node.getNodePath()[0] === editor.node &&
      node.getNodePath().every(n => !n.parent || n.parent.childs?.includes(n))) {
    record.path = node.getPath()
  }
  record.node = at(lastDocument, record.path) === undefined ? null :
    editor.node.findNodeByPath(record.path)
}

function markRows() {
  for (const row of highlighted) {
    delete row.dataset.bookmarked
    delete row.dataset.current
  }
  highlighted = []
  if (editor.getMode() !== 'tree') return
  function show(record, flag) {
    resolve(record)
    const row = record.node?.dom.tr
    if (row) {
      row.dataset[flag] = ''
      highlighted.push(row)
    }
  }
  if (current) show(current, 'current')
  for (const mark of bookmarks) show(mark, 'bookmarked')
}

function draw() {
  markRows()
  drawSelection()
  drawList()
}

function sync() {
  cancelAnimationFrame(updateFrame)
  lastDocument = editor.get()
  draw()
}

function scheduleSync() {
  cancelAnimationFrame(updateFrame)
  updateFrame = requestAnimationFrame(() => {
    if (editor.getMode() === 'code') {
      try { lastDocument = editor.get() } catch { return }
    } else lastDocument = editor.get()
    showError()
    draw()
  })
}

function bringIntoView(center = false) {
  const row = current?.node?.dom.tr
  if (!row?.isConnected || editor.getMode() !== 'tree' || document.body.classList.contains('browsing')) return
  const pane = editor.scrollableContent
  const box = pane.getBoundingClientRect()
  const item = row.getBoundingClientRect()
  if (center || item.top < box.top || item.bottom > box.bottom) {
    pane.scrollTop += item.top - box.top - (box.height - item.height) / 2
  }
}

function reveal(focus = false) {
  if (!current || editor.getMode() !== 'tree') return
  resolve(current)
  const node = current.node
  if (!node) return
  clearTimeout(editor.animateTimeout)
  node.expandPathToNode()
  editor._updateTreePath(node.getNodePath())
  markRows()
  if (focus) {
    if (phone.matches) {
      node.dom.tr.tabIndex = -1
      node.dom.tr.focus({preventScroll: true})
    } else node.focus('value')
  }
  bringIntoView(true)
  requestAnimationFrame(() => bringIntoView(true))
}

function setBrowsing(open) {
  document.body.classList.toggle('browsing', phone.matches && open)
  $('toggle').setAttribute('aria-expanded', String(phone.matches ? open : !document.body.classList.contains('folded')))
  if (phone.matches && open) {
    const selected = $('list').querySelector('[aria-current=true]')
    ;(selected || $('back')).focus()
  } else if (editor.getMode() === 'code') {
    editor.resize()
  }
}

function jump(path) {
  try {
    sync()
    if (editor.getMode() !== 'tree') editor.setMode('tree')
  } catch (error) {
    setBrowsing(false)
    showError('請先修正 Code 的 JSON 格式。' + error.message)
    return
  }
  current = {path}
  removed = null
  showError()
  setBrowsing(false)
  draw()
  reveal(true)
  if (!current.node) $('bookmark').focus()
}

function choose(node) {
  const path = node.getPath()
  if (equal(path, current?.path)) return
  current = {path, node}
  removed = null
  sync()
  bringIntoView()
}

// A search result is selected by the native search box without focusing the cell.
const watchedRows = new MutationObserver(changes => {
  let rowsChanged = false
  let hit
  for (const change of changes) {
    if (change.target === editor.tbody) {
      rowsChanged = true
      for (const row of change.addedNodes) {
        if (row.node?.getLevel) row.style.setProperty('--level', row.node.getLevel())
      }
    } else if (change.type === 'attributes' && change.target.classList.contains('jsoneditor-highlight-active')) {
      hit = change.target.closest('.jsoneditor-values')?.closest('tr')?.node
    }
  }
  if (hit && document.activeElement.closest('.jsoneditor-search')) {
    choose(hit)
    editor._updateTreePath(hit.getNodePath())
  } else if (rowsChanged) markRows()
})

function setupMode() {
  watchedRows.disconnect()
  if (editor.getMode() === 'tree') {
    const search = editor.menu.querySelector('input')
    search.placeholder = '搜尋'
    search.setAttribute('aria-label', '搜尋欄位與值')
    for (const row of editor.tbody.rows) {
      if (row.node?.getLevel) row.style.setProperty('--level', row.node.getLevel())
    }
    watchedRows.observe(editor.tbody, {childList: true, subtree: true, attributeFilter: ['class']})
  } else {
    for (const record of [...bookmarks, current]) if (record) delete record.node
  }
  sync()
  reveal()
}

const editor = new JSONEditor($('editor'), {
  mode: 'tree',
  modes: ['tree', 'code'],
  language: 'en',
  languages: {en: {
    selectNode: '選取欄位…', expandAll: '全部展開', collapseAll: '全部收合',
    searchTitle: '搜尋欄位與值', searchNextResultTitle: '下一筆（Enter）',
    searchPreviousResultTitle: '上一筆（Shift + Enter）',
    undo: '復原', redo: '重做', undoTitle: '復原（Ctrl+Z）', redoTitle: '重做（Ctrl+Shift+Z）',
    sortTitleShort: '排序', modeEditorTitle: '切換編輯模式'
  }},
  history: true,
  search: true,
  onError(error) { showError(error.message) },
  onChange: scheduleSync,
  onModeChange: setupMode,
  onEvent(info, event) {
    if (event.type === 'click' || event.type === 'focus') {
      const node = event.target.closest('table.jsoneditor-values')?.closest('tr')?.node
      if (node) choose(node)
    }
  }
}, sample)

$('editor').addEventListener('input', event => {
  if (event.target.closest('table.jsoneditor-values')) scheduleSync()
})
$('editor').addEventListener('click', event => {
  if (editor.getMode() !== 'tree' || event.target.closest('button')) return
  const node = event.target.closest('table.jsoneditor-values')?.closest('tr')?.node ?? event.target.closest('tr')?.node
  if (node?.getPath) choose(node)
})

$('bookmark').onclick = () => {
  if (!current) return
  if (activeNote) {
    const index = bookmarks.indexOf(activeNote)
    removed = {index, mark: activeNote}
    bookmarks.splice(index, 1)
    draw()
    $('bookmark').focus()
  } else {
    if (equal(removed?.mark.path, current.path)) bookmarks.splice(removed.index, 0, removed.mark)
    else bookmarks.push({path: current.path, note: ''})
    removed = null
    draw()
    $('note').focus({preventScroll: true})
    $('list').querySelector('[aria-current=true]')?.scrollIntoView({block: 'nearest'})
  }
  bringIntoView()
}

$('note').oninput = () => {
  if (!activeNote) return
  activeNote.note = $('note').value
  const preview = $('list').querySelector('[aria-current=true] .preview')
  preview.textContent = activeNote.note
  preview.hidden = !activeNote.note
}
$('done').onclick = () => {
  $('note').blur()
  $('done').blur()
}
$('note').addEventListener('keydown', e => {
  if (!e.isComposing && (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter'))) {
    e.preventDefault()
    $('bookmark').focus()
  }
})

$('toggle').onclick = () => {
  if (phone.matches) setBrowsing(!document.body.classList.contains('browsing'))
  else {
    document.body.classList.toggle('folded')
    setBrowsing(false)
    bringIntoView()
  }
}
$('back').onclick = () => { setBrowsing(false); $('toggle').focus(); bringIntoView() }
phone.addEventListener('change', () => { setBrowsing(false); bringIntoView() })
window.addEventListener('resize', () => requestAnimationFrame(() => bringIntoView()))

function menu(open) { $('files').setAttribute('aria-expanded', String(open)) }
$('files').onclick = () => menu($('files').getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', e => {
  if (!e.target.closest('#files')) menu(false)
})
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if ($('files').getAttribute('aria-expanded') === 'true') {
    menu(false)
    $('files').focus()
  } else if (document.body.classList.contains('browsing')) $('back').click()
})
$('dismiss').onclick = () => showError()

function validPath(path) {
  return Array.isArray(path) && path.every(key =>
    typeof key === 'string' || (Number.isInteger(key) && key >= 0))
}
function openFile(content, filename, isWork) {
  let data = content
  let marks = []
  let selection = null
  if (isWork) {
    if (content?.format !== format || !Object.hasOwn(content, 'document') ||
        typeof content.filename !== 'string' || !Array.isArray(content.bookmarks) ||
        !content.bookmarks.every(b => validPath(b?.path) && typeof b.note === 'string') ||
        !(content.selection === null || validPath(content.selection))) {
      throw new Error('請選擇由「匯出工作檔」下載的 JSON。一般文件請用「載入 JSON」。')
    }
    data = content.document
    marks = content.bookmarks
    selection = content.selection
    filename = content.filename
  }
  current = null
  removed = null
  bookmarks = []
  editor.set(data)
  if (editor.getMode() !== 'tree') editor.setMode('tree')
  $('filename').textContent = filename
  $('filename').title = filename
  bookmarks = marks
  if (selection) {
    current = {path: selection}
    document.body.classList.remove('folded')
  }
  setBrowsing(false)
  showError()
  sync()
  editor.scrollableContent.scrollTop = 0
  $('list').scrollTop = 0
  $('selected').scrollTop = 0
  reveal()
  if (current && !phone.matches) $('selected').focus({preventScroll: true})
}

function connectFile(button, input, work) {
  $(button).onclick = () => $(input).click()
  $(input).onchange = async event => {
    const file = event.target.files[0]
    if (!file) return
    try {
      const content = JSON.parse((await file.text()).replace(/^\uFEFF/, ''))
      openFile(content, file.name, work)
    } catch (error) {
      showError((work ? '工作檔匯入失敗。' : 'JSON 載入失敗。') + error.message)
    }
    event.target.value = ''
  }
}

function save(work) {
  try {
    sync()
    const filename = $('filename').textContent
    const content = work ? {
      format, filename, document: lastDocument,
      bookmarks: bookmarks.map(({path, note}) => ({path, note})),
      selection: current?.path ?? null
    } : lastDocument
    const link = document.createElement('a')
    link.download = work ? filename.replace(/\.json$/i, '') + '.work.json' : filename
    link.href = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], {type: 'application/json'}))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    showError()
  } catch (error) {
    showError('請先修正 JSON 格式。' + error.message)
  }
}

connectFile('open', 'file', false)
connectFile('import', 'work-file', true)
$('download').onclick = () => save(false)
$('export').onclick = () => save(true)

// Start the bundled route with its first count visible. Imported files keep their own selection.
editor.expandAll()
setupMode()
current = {path: ['branches', 0, 'stops', 0, 'books', 0, 'copies']}
draw()
editor._updateTreePath(current.node.getNodePath())
setBrowsing(false)
bringIntoView()
