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
const toggle = byId('toggle')
const note = byId('note')
const list = byId('list')
const mobile = matchMedia('(max-width: 780px)')
const workFormat = 'jsoneditor-bookmarks'
let content = sample
let selected = ['branches', 0, 'stops', 0, 'books', 0, 'copies']
let bookmarks = []
let activeNode = null
let invalid = false
let lastTreeInput = -Infinity

// Keep array indices as numbers and object keys as strings, including empty keys.
function same(a, b) {
  return a && b && a.length === b.length && a.every((part, i) => part === b[i])
}
function findBookmark(path) {
  return bookmarks.find(item => same(item.path, path))
}
function breadcrumb(path) {
  return path.map((key, i) => {
    if (typeof key === 'number') return '[' + key + ']'
    if (/^[\p{L}_$][\p{L}\p{M}\p{N}_$]*$/u.test(key)) return (i ? '.' : '') + key
    return '[' + JSON.stringify(key) + ']'
  }).join('') || '$'
}
function describe(path) {
  let value = content
  const names = []
  function collectName() {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return
    const label = value.title ?? value.name ?? value.label ?? value.id
    if ((typeof label === 'string' && label.trim()) || typeof label === 'number') names.push(label)
  }
  collectName()
  for (const key of path) {
    if (!value || typeof value !== 'object' || Array.isArray(value) !== (typeof key === 'number') || !Object.hasOwn(value, key)) {
      return { context: names.join(' › '), missing: true }
    }
    value = value[key]
    collectName()
  }
  return { context: names.join(' › '), value }
}
function fieldName(path) {
  if (!path.length) return '$'
  const key = path.at(-1)
  return typeof key === 'number' ? '[' + key + ']' : key || '""'
}
function displayValue(value) {
  if (Array.isArray(value)) return '[' + value.length + ']'
  if (value && typeof value === 'object') return '{' + Object.keys(value).length + '}'
  return JSON.stringify(value)
}
function span(className, text) {
  const el = document.createElement('span')
  el.className = className
  el.textContent = text
  return el
}
function writePair(el, path, info) {
  const value = invalid ? 'JSON 格式錯誤' : info.missing ? '欄位已移除' : displayValue(info.value)
  el.replaceChildren(span('field', fieldName(path)), span('colon', ' : '),
    span(invalid || info.missing ? 'missing' : 'value ' + typeof info.value, value))
  el.title = el.textContent
}

// The editor owns the document and its undo stack. Tree nodes are retained only
// while Tree is open, so a key rename or a drag can move its bookmark with it.
function treeNode(path) {
  if (!path || editor.getMode() !== 'tree') return null
  const node = editor.node?.findNodeByPath(path)
  return node && same(node.getPath(), path) ? node : null
}
function pathOf(node, fallback) {
  const path = node?.getPath()
  return path && treeNode(path) === node ? path : fallback
}
function readDocument() {
  return editor.getMode() === 'code' ? JSON.parse(editor.getText()) : editor.get()
}
function syncContent() {
  try {
    content = readDocument()
    invalid = false
    message.textContent = ''
    if (editor.getMode() === 'tree') {
      selected = pathOf(activeNode, selected)
      for (const item of bookmarks) item.path = pathOf(item.node, item.path)
    }
  } catch {
    invalid = true
  }
}

function styleTree() {
  if (editor.getMode() !== 'tree') return
  byId('editor').querySelectorAll('.is-current, .is-marked').forEach(el => el.classList.remove('is-current', 'is-marked'))
  activeNode = treeNode(selected)
  activeNode?.dom.tree?.classList.add('is-current')
  for (const item of bookmarks) {
    item.node = treeNode(item.path)
    item.node?.dom.tree?.classList.add('is-marked')
  }
}
function drawCurrent() {
  const item = findBookmark(selected)
  const info = selected && describe(selected)
  const disabled = invalid || !info || info.missing
  toggle.disabled = disabled && !item
  toggle.classList.toggle('remove', Boolean(item))
  toggle.querySelector('span').textContent = item ? '移除書籤' : '加入書籤'
  byId('locate').disabled = disabled
  byId('context').textContent = info?.context || ''
  byId('path').textContent = selected ? breadcrumb(selected) : ''
  if (selected) writePair(byId('pair'), selected, info)
  else byId('pair').textContent = '請在 Tree 選取欄位'
  byId('memo').hidden = !item
  if (note.value !== (item?.note ?? '')) note.value = item?.note ?? ''
}
function drawList() {
  document.querySelectorAll('.count').forEach(el => { el.textContent = bookmarks.length })
  byId('empty').hidden = bookmarks.length > 0
  for (const item of bookmarks) {
    const info = describe(item.path)
    if (!item.button) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'bookmark'
      button.onclick = () => jump(item.path)
      button.append(span('context'), span('pair'), span('path'), span('preview'))
      item.button = button
      list.append(button)
    }
    const button = item.button
    if (same(selected, item.path)) button.setAttribute('aria-current', 'true')
    else button.removeAttribute('aria-current')
    button.querySelector('.context').textContent = info.context
    writePair(button.querySelector('.pair'), item.path, info)
    button.querySelector('.path').textContent = breadcrumb(item.path)
    button.querySelector('.preview').textContent = item.note
  }
}
function draw() {
  drawCurrent()
  drawList()
  styleTree()
}
function showList(open) {
  document.querySelector('aside').classList.toggle('show-list', open)
  byId('show-list').setAttribute('aria-expanded', String(open))
}
byId('show-list').onclick = () => showList(byId('show-list').getAttribute('aria-expanded') !== 'true')

function selectField(path) {
  if (!path) return
  showList(false)
  if (same(selected, path)) return
  selected = path.slice()
  activeNode = treeNode(selected)
  draw()
}
function jump(path) {
  if (!path) return
  syncContent()
  if (invalid) {
    message.textContent = '請先修正 Code 裡的 JSON 格式，再回到欄位。'
    return
  }
  selected = path.slice()
  showList(false)
  if (editor.getMode() === 'code') {
    editor.setMode('tree')
    return
  }
  const node = treeNode(selected)
  if (!node) {
    draw()
    return
  }
  // Native search scrolls in timed steps. A bookmark jump supersedes that destination.
  clearTimeout(editor.animateTimeout)
  delete editor.animateTimeout
  delete editor.animateCallback
  editor.expand({ path, isExpand: true, withPath: true, recursive: false })
  editor.setSelection({ path })
  draw()
  // Centre the exact row, including after the mobile list closes or a note opens.
  node.dom.tree?.scrollIntoView({ block: 'center', inline: 'nearest' })
  if (editor.treePath) editor._updateTreePath(node.getNodePath())
}
byId('locate').onclick = () => jump(selected)
toggle.onclick = () => {
  if (!selected) return
  const item = findBookmark(selected)
  if (item) {
    bookmarks.splice(bookmarks.indexOf(item), 1)
    item.button.remove()
  } else {
    bookmarks.push({path: selected.slice(), note: ''})
  }
  showList(false)
  draw()
  if (!item) {
    activeNode?.dom.tree?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    if (!mobile.matches) note.focus({preventScroll: true})
  }
}
note.oninput = () => {
  const item = findBookmark(selected)
  if (item) {
    item.note = note.value
    item.button.querySelector('.preview').textContent = item.note
  }
}
function prepareTree() {
  const search = document.querySelector('.jsoneditor-search input')
  search.placeholder = '搜尋'
  search.setAttribute('aria-label', '搜尋')
  // Version 10.4.3 queues Tree history after input. Keep Tree alive until that
  // write has run if the mode switch is clicked during the debounce interval.
  const switcher = document.querySelector('#editor .jsoneditor-modes > button')
  switcher.addEventListener('click', event => {
    const remaining = lastTreeInput + editor.node.DEBOUNCE_INTERVAL - performance.now()
    if (remaining > 0) {
      event.stopImmediatePropagation()
      setTimeout(() => { if (switcher.isConnected) switcher.click() }, remaining + 2)
    }
  }, true)
}
const editor = new JSONEditor(byId('editor'), {
  mode: 'tree',
  modes: ['tree', 'code'],
  language: 'en',
  history: true,
  search: true,
  onEvent({path}, event) {
    if (event.type === 'input' || event.type === 'change') {
      lastTreeInput = performance.now()
      syncContent()
      selectField(path)
      draw()
    } else if (event.type === 'focus' || event.type === 'click') selectField(path)
  },
  onSelectionChange(start) {
    if (start && !same(selected, start.path) && editor.getMode() === 'tree' && same(editor.getSelection().start?.path, start.path)) selectField(start.path)
  },
  onClassName({path}) {
    const depth = 'depth-' + Math.min(12, path.length)
    return depth + (same(path, selected) ? ' is-current' : '') + (findBookmark(path) ? ' is-marked' : '')
  },
  onChange() {
    syncContent()
    draw()
  },
  onModeChange(mode) {
    activeNode = null
    for (const item of bookmarks) item.node = null
    syncContent()
    if (mode === 'tree') {
      prepareTree()
      if (selected) return jump(selected)
    }
    draw()
  },
  onError(error) { message.textContent = error.message }
}, sample)
prepareTree()
editor.expandAll()
draw()
editor._updateTreePath(activeNode.getNodePath())
activeNode.dom.tree.scrollIntoView({ block: 'nearest', inline: 'nearest' })

// Release the whole-row selection before JSONEditor starts its drag handler,
// so the first touch after jumping places the caret directly in the value.
byId('editor').addEventListener('pointerdown', event => {
  if (event.target.closest('.is-current [contenteditable="true"]') && editor.multiselection?.nodes.length === 1) editor.setSelection()
}, true)

// A row's padding is also a touch target. Leave JSONEditor's menus and toggles alone.
byId('editor').addEventListener('click', event => {
  if (event.target.closest('button, a, input, select')) return
  const row = event.target.closest('table.jsoneditor-tree > tbody > tr')
  if (row?.node?.getPath) selectField(row.node.getPath())
})

function isPath(path) {
  return Array.isArray(path) && path.every(key => typeof key === 'string' || (Number.isSafeInteger(key) && key >= 0))
}
function openFile(data, name, work) {
  let nextSelection = null
  let nextBookmarks = []
  if (work) {
    if (data?.format !== workFormat || data.version !== 1 || !Object.hasOwn(data, 'document') ||
        typeof data.filename !== 'string' || !(data.selection === null || isPath(data.selection)) ||
        !Array.isArray(data.bookmarks) || !data.bookmarks.every(item => isPath(item?.path) && typeof item.note === 'string')) {
      throw new Error('請選擇由「匯出工作檔」下載的 JSON 工作檔。')
    }
    nextSelection = data.selection
    nextBookmarks = data.bookmarks.map(({path, note}) => ({path, note}))
    name = data.filename
    data = data.document
  }
  activeNode = null
  selected = nextSelection
  bookmarks = nextBookmarks
  list.replaceChildren()
  showList(false)
  invalid = false
  message.textContent = ''
  filename.textContent = name
  document.title = name + ' · JSONEditor'
  editor.set(data)
  content = data
  if (editor.getMode() !== 'tree') editor.setMode('tree')
  if (selected) jump(selected)
  else {
    editor.scrollableContent.scrollTop = 0
    draw()
  }
}
function bindFile(button, input, work) {
  byId(button).onclick = () => byId(input).click()
  byId(input).onchange = async event => {
    const file = event.target.files[0]
    if (!file) return
    try {
      openFile(JSON.parse(await file.text()), file.name, work)
    } catch (error) {
      message.textContent = '無法' + (work ? '匯入工作檔' : '載入 JSON') + '。' + error.message
    }
    event.target.value = ''
  }
}
bindFile('open', 'file', false)
bindFile('import-work', 'work-file', true)

function download(work) {
  syncContent()
  if (invalid) {
    message.textContent = '請先修正 Code 裡的 JSON 格式，再下載或匯出。'
    return
  }
  const name = filename.textContent
  const data = work ? {
    format: workFormat,
    version: 1,
    filename: name,
    document: content,
    bookmarks: bookmarks.map(({path, note}) => ({path, note})),
    selection: selected
  } : content
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}))
  link.download = work ? name.replace(/\.json$/i, '') + '.work.json' : name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
byId('download').onclick = () => download(false)
byId('export-work').onclick = () => download(true)
