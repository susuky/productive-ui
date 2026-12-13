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
const file = byId('file')
const filename = byId('filename')
const message = byId('message')
const sheet = byId('sheet')
const panel = byId('current')
const note = byId('note')
const toggle = byId('toggle')
const list = byId('bookmarks')
const treeHost = byId('editor')
const workFormat = 'bookmobile-workspace'
const firstBook = ['branches', 0, 'stops', 0, 'books', 0, 'copies']

let model = sample
let selected = firstBook
let marks = []
let selectedNode
let activeMark
let invalidCode = false
let noticeTimer
let editTimer
let editor

// A number is an array index. A string, including "0", is an object key.
function samePath(a, b) {
  return a.length === b.length && a.every((part, i) => part === b[i])
}

function pathText(path) {
  if (!path.length) return '$'
  return path.map((part, i) => {
    if (typeof part === 'number') return '[' + part + ']'
    if (/^[A-Za-z_$][\w$]*$/.test(part)) return (i ? '.' : '') + part
    return '[' + JSON.stringify(part) + ']'
  }).join('')
}

function keyText(path) {
  const key = path.at(-1)
  if (!path.length) return '根節點'
  return typeof key === 'number' ? '[' + key + ']' : (key.trim() ? key : JSON.stringify(key))
}

function nameOf(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return ''
  return [item.title, item.name, item.label, item.id].find(x => typeof x === 'string' && x.trim()) || ''
}

function describe(path) {
  let value = model
  const names = []
  for (const key of path) {
    const label = nameOf(value)
    if (label) names.push(label)
    if (!value || typeof value !== 'object' ||
        Array.isArray(value) !== (typeof key === 'number') || !Object.hasOwn(value, key)) {
      return { missing: true, text: '欄位已不存在', context: names.join(' › ') }
    }
    value = value[key]
  }
  const label = nameOf(value)
  if (label) names.push(label)
  let type = value === null ? 'null' : typeof value
  let text
  if (Array.isArray(value)) text = '[' + value.length + ']'
  else if (type === 'object') text = '{' + Object.keys(value).length + '}'
  else text = JSON.stringify(value)
  return { type, text, context: names.join(' › ') }
}

function showError(text = '') {
  message.textContent = text
  byId('error').hidden = !text
}
byId('dismiss-error').onclick = () => showError()

function showValue(target, item) {
  target.textContent = invalidCode ? 'JSON 語法錯誤' : item.text
  target.dataset.type = invalidCode ? 'error' : item.type || 'missing'
}

function make(tag, className, content) {
  const child = document.createElement(tag)
  if (className) child.className = className
  if (content !== undefined) child.textContent = content
  return child
}

function renderList() {
  for (const badge of document.querySelectorAll('.count')) badge.textContent = marks.length
  byId('empty').hidden = marks.length > 0
  const fragment = document.createDocumentFragment()
  for (const entry of marks) {
    const item = describe(entry.path)
    const button = make('button', 'saved')
    button.setAttribute('aria-current', String(entry === activeMark))
    button.title = '定位到 ' + pathText(entry.path)
    const heading = make('span', 'saved-field')
    const value = make('code')
    showValue(value, item)
    heading.append(make('code', '', keyText(entry.path)), value)
    button.append(heading)
    if (item.context) button.append(make('span', 'saved-context', item.context))
    button.append(make('code', 'saved-path', pathText(entry.path)))
    if (entry.note) button.append(make('span', 'saved-note', entry.note))
    button.onclick = () => {
      if (sheet.open) sheet.close()
      locate(entry.path)
    }
    fragment.append(button)
  }
  list.replaceChildren(fragment)
}

function render() {
  const item = describe(selected)
  const mark = marks.find(m => samePath(selected, m.path))
  byId('field-name').textContent = keyText(selected)
  showValue(byId('field-value'), item)
  byId('context').textContent = item.context
  byId('path').textContent = pathText(selected)
  toggle.disabled = !mark && (item.missing || invalidCode)
  toggle.setAttribute('aria-pressed', String(!!mark))
  toggle.querySelector('span').textContent = mark ? '移除書籤' : '加入書籤'
  toggle.classList.toggle('primary', !mark)
  byId('memo').hidden = !mark
  if (mark !== activeMark) {
    note.value = mark?.note || ''
    note.scrollTop = 0
    byId('edited').textContent = ''
  }
  activeMark = mark
  renderList()
  paintRows()
}

// DOM and node references belong to this editor instance only.
// They let bookmarks follow Tree renames and moves, and never enter a file.
function nodeAt(path) {
  const node = editor.node?.findNodeByPath(path)
  return node && samePath(path, node.getPath()) ? node : undefined
}

function bindTree() {
  selectedNode = nodeAt(selected)
  for (const mark of marks) mark.node = nodeAt(mark.path)
}

function livePath(node, fallback) {
  const current = node?.getPath()
  return current && nodeAt(current) === node ? current : fallback
}

function readModel() {
  if (editor.getMode() === 'tree') {
    selected = livePath(selectedNode, selected)
    for (const mark of marks) mark.path = livePath(mark.node, mark.path)
    bindTree()
    model = editor.get()
  } else {
    model = JSON.parse(editor.getText())
  }
  invalidCode = false
}

function paintRows() {
  if (!editor?.tbody) return
  const saved = new Set(marks.map(mark => mark.node).filter(Boolean))
  for (const row of editor.tbody.rows) {
    const n = row.node
    if (!n?.dom?.tree || !n.getLevel) continue
    n.dom.tree.style.setProperty('--level', n.getLevel())
    row.toggleAttribute('data-current', n === selectedNode)
    row.toggleAttribute('data-saved', saved.has(n))
  }
}

function selectField(path) {
  if (samePath(path, selected)) return
  selected = path.slice()
  selectedNode = nodeAt(selected)
  panel.scrollTop = 0
  render()
}

function locate(path) {
  try {
    readModel()
    if (editor.getMode() !== 'tree') editor.setMode('tree')
  } catch {
    showError('請先修正 Code 裡的 JSON 語法，再回到 Tree。')
    return
  }
  selected = path.slice()
  bindTree()
  panel.scrollTop = 0
  render()
  if (!selectedNode) {
    showError('文件裡已經沒有這個欄位。筆記仍保留在書籤裡。')
    return
  }
  showError()
  // JSONEditor reveals ancestors and any paginated array rows.
  selectedNode.expandPathToNode()
  editor._updateTreePath(selectedNode.getNodePath())
  paintRows()
  const row = selectedNode.dom.tr
  const viewport = editor.scrollableContent
  if (row.offsetTop + row.offsetHeight * 2 <= viewport.clientHeight) viewport.scrollTop = 0
  else row.scrollIntoView({block: 'center', inline: 'nearest'})
  selectedNode.dom.value?.scrollIntoView({block: 'nearest', inline: 'nearest'})
}

toggle.onclick = () => {
  clearTimeout(noticeTimer)
  byId('notice').hidden = true
  if (activeMark) {
    const removed = activeMark
    const index = marks.indexOf(removed)
    marks.splice(index, 1)
    byId('notice').hidden = false
    byId('undo-remove').onclick = () => {
      byId('notice').hidden = true
      removed.node = nodeAt(removed.path)
      marks.splice(index, 0, removed)
      render()
    }
    noticeTimer = setTimeout(() => { byId('notice').hidden = true }, 6000)
  } else {
    marks.push({ path: selected.slice(), note: '', node: selectedNode })
  }
  render()
  if (activeMark && !matchMedia('(pointer: coarse)').matches) note.focus({ preventScroll: true })
  if (selectedNode?.dom?.tr?.isConnected) selectedNode.dom.tr.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

note.oninput = () => {
  activeMark.note = note.value
  byId('edited').textContent = '已更新'
  clearTimeout(editTimer)
  editTimer = setTimeout(() => { byId('edited').textContent = '' }, 1400)
  renderList()
}

function prepareTree() {
  observer.disconnect()
  if (!editor.tbody) return
  observer.observe(editor.tbody, {childList: true})
  const search = treeHost.querySelector('.jsoneditor-search input')
  search.placeholder = '搜尋欄位或值'
  search.setAttribute('aria-label', search.placeholder)
  const titles = {
    'expand-all':'全部展開', 'collapse-all':'全部收合', sort:'排序', transform:'篩選、排序或轉換',
    undo:'復原 (Ctrl+Z)', redo:'重做 (Ctrl+Shift+Z)', next:'下一筆 (Enter)',
    previous:'上一筆 (Shift+Enter)', refresh:'重新搜尋', modes:'切換編輯模式'
  }
  for (const [name, title] of Object.entries(titles)) {
    const control = treeHost.querySelector('button.jsoneditor-' + name)
    if (control) control.title = title
  }
  bindTree()
}

const observer = new MutationObserver(paintRows)
editor = new JSONEditor(treeHost, {
  mode: 'tree',
  modes: ['tree', 'code'],
  language: 'en',
  history: true,
  search: true,
  onNodeName(node) {
    if (node.type === 'object' && typeof node.path.at(-1) === 'number') {
      const name = nameOf(node.value)
      if (name) return name.length > 30 ? name.slice(0, 30) + '…' : name
    }
  },
  onEvent(node, event) {
    if (event.type === 'focus' || event.type === 'click' || event.type === 'change') selectField(node.path)
  },
  onSelectionChange(start, end) {
    if (start && end && samePath(start.path, end.path) && editor.getSelection?.().start) selectField(start.path)
  },
  onChange() {
    if (!editor) return
    try {
      readModel()
    } catch {
      invalidCode = true
    }
    render()
  },
  onModeChange(mode) {
    if (!editor) return
    prepareTree()
    readModel()
    if (mode === 'tree') locate(selected)
    else render()
  },
  onError(error) { showError('請檢查 JSON 內容。' + error.message) }
}, sample)

// The native field callback excludes disclosure arrows and the blank part of each row.
treeHost.addEventListener('click', event => {
  const row = event.target.closest('table.jsoneditor-tree > tbody > tr')
  if (row?.node?.getPath && !event.target.closest('.jsoneditor-dragarea,.jsoneditor-contextmenu-button')) {
    selectField(row.node.getPath())
  }
})

prepareTree()
locate(firstBook)

function openSheet(title, id) {
  byId('sheet-title').textContent = title
  byId('sheet-body').append(byId(id))
  sheet.showModal()
  byId('sheet-body').scrollTop = 0
}

byId('show-list').onclick = () => openSheet('書籤（' + marks.length + '）', 'list-pane')
byId('show-files').onclick = () => openSheet('檔案', 'file-actions')
byId('close-sheet').onclick = () => sheet.close()
sheet.onclick = event => {
  if (event.target === sheet && event.clientY < sheet.getBoundingClientRect().top) sheet.close()
}
sheet.onclose = () => {
  byId('list-slot').append(byId('list-pane'))
  byId('file-slot').append(byId('file-actions'))
}
for (const limit of [780, 900]) {
  matchMedia('(max-width:' + limit + 'px)').onchange = () => {
    if (sheet.open) sheet.close()
    editor.resize?.()
  }
}

function validPath(path) {
  return Array.isArray(path) && path.every(k => typeof k === 'string' || (Number.isSafeInteger(k) && k >= 0))
}

function validateWork(data) {
  if (data?.format !== workFormat || data.version !== 1 || !Object.hasOwn(data, 'document') ||
      typeof data.filename !== 'string' || !data.filename || !validPath(data.selection) ||
      !Array.isArray(data.bookmarks) || !data.bookmarks.every((m, i, all) =>
        validPath(m?.path) && typeof m.note === 'string' && !all.slice(0, i).some(b => samePath(b.path, m.path)))) {
    throw new Error('請選擇由「匯出工作檔」產生的 JSON 工作檔。')
  }
}

function loadDocument(data, name, work) {
  if (work) validateWork(data)
  const content = work ? data.document : data
  const newMarks = work ? data.bookmarks.map(m => ({path: m.path, note: m.note})) : []
  const first = content && typeof content === 'object' ? Object.keys(content)[0] : undefined
  const firstPath = first === undefined ? [] : [Array.isArray(content) ? 0 : first]
  if (editor.getMode() === 'code') {
    editor.set(content)
    editor.setMode('tree')
  } else editor.set(content)
  model = content
  filename.textContent = work ? data.filename : name
  filename.title = filename.textContent
  marks = newMarks
  selected = work ? data.selection : firstPath
  byId('notice').hidden = true
  list.scrollTop = 0
  prepareTree()
  locate(selected)
}

function pickFile(button, input, work) {
  byId(button).onclick = () => {
    if (sheet.open) sheet.close()
    input.click()
  }
  input.onchange = async () => {
    const chosen = input.files[0]
    if (!chosen) return
    try {
      const content = JSON.parse((await chosen.text()).replace(/^\uFEFF/, ''))
      loadDocument(content, chosen.name, work)
    } catch (error) {
      showError(error instanceof SyntaxError ? '檔案不是有效的 JSON，請檢查內容。' : error.message)
    } finally {
      input.value = ''
    }
  }
}
pickFile('open', file, false)
pickFile('import-work', byId('work-file'), true)

function download(work) {
  if (sheet.open) sheet.close()
  try {
    readModel()
    const content = work ? {
      format: workFormat, version: 1, filename: filename.textContent, document: model,
      bookmarks: marks.map(({path, note}) => ({path, note})), selection: selected
    } : model
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], {type: 'application/json'}))
    link.download = work ? filename.textContent.replace(/\.json$/i, '') + '.work.json' : filename.textContent
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    showError()
  } catch (error) {
    showError('請先修正 JSON 語法，再下載文件或匯出工作檔。')
  }
}
byId('download').onclick = () => download(false)
byId('export-work').onclick = () => download(true)
