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
const notes = byId('noteText')
const mobile = matchMedia('(max-width: 760px)')
const firstField = ['branches', 0, 'stops', 0, 'books', 0, 'copies']
const format = 'bookmobile-work/1'
let selectedPath = firstField
let bookmarks = []
let documentData = sample
let annotated = []
let lastRemoval
let closeNotice
let editor

// Retain numeric indexes and string keys separately, including keys with dots.
function samePath(a, b) {
  return a.length === b.length && a.every((part, i) => part === b[i])
}
function bookmarkAt(path) {
  return bookmarks.find(entry => samePath(entry.path, path))
}
function displayPath(path) {
  return path.reduce((text, key) => {
    if (typeof key === 'number') return text + '[' + key + ']'
    if (/^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(key)) return text ? text + '.' + key : key
    return text + '[' + JSON.stringify(key) + ']'
  }, '') || '$'
}
function writePath(target, path) {
  target.replaceChildren()
  for (const part of displayPath(path).split(/(?=\.)/)) {
    if (target.childNodes.length) target.append(document.createElement('wbr'))
    target.append(part)
  }
}
function label(path) {
  const name = path.at(-1)
  return !path.length ? '$' : typeof name === 'number' ? '[' + name + ']' : name || '""'
}
function describe(path) {
  let value = documentData
  const context = []
  for (const key of path) {
    if (value === null || typeof value !== 'object' ||
        Array.isArray(value) !== (typeof key === 'number') || !Object.hasOwn(value, key)) {
      return { summary: '欄位已不存在', missing: true, context: context.join(' › ') }
    }
    value = value[key]
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const name = [value.name, value.title, value.id].find(v => typeof v === 'string' && v.trim())
      if (name) context.push(name)
    }
  }
  const summary = Array.isArray(value) ? '[' + value.length + ']'
    : value !== null && typeof value === 'object' ? '{' + Object.keys(value).length + '}'
    : JSON.stringify(value)
  return { summary, context: context.join(' › '), missing: false }
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#' + name)
  svg.setAttribute('aria-hidden','true')
  svg.append(use)
  return svg
}
function element(tag, className, content) {
  const result = document.createElement(tag)
  result.className = className
  result.textContent = content
  return result
}
function treeNode(path) {
  return editor.getMode() === 'tree' && editor.node?.findNodeByPath(path)
}
function markRows() {
  for (const row of annotated) row.classList.remove('picked', 'marked')
  annotated = []
  if (editor.getMode() !== 'tree') return
  for (const {path} of [...bookmarks, {path:selectedPath}]) {
    const row = treeNode(path)?.dom?.tr
    if (!row) continue
    if (bookmarkAt(path)) row.classList.add('marked')
    if (samePath(path, selectedPath)) row.classList.add('picked')
    annotated.push(row)
  }
}
function renderCurrent() {
  const current = describe(selectedPath)
  const entry = bookmarkAt(selectedPath)
  byId('field').textContent = label(selectedPath)
  byId('value').textContent = current.summary
  byId('context').textContent = current.context
  writePath(byId('path'), selectedPath)
  byId('locate').disabled = current.missing
  const toggle = byId('toggle')
  toggle.replaceChildren(icon(entry ? 'bin' : 'add'), entry ? '移除書籤' : '加入書籤')
  toggle.classList.toggle('primary', !entry)
  toggle.disabled = !entry && current.missing
  byId('notes').hidden = !entry
  if (notes.value !== (entry?.note || '')) {
    notes.value = entry?.note || ''
    notes.scrollTop = 0
  }
}
function renderList() {
  byId('count').textContent = byId('mobileCount').textContent = bookmarks.length
  byId('empty').hidden = !!bookmarks.length
  const items = byId('items')
  items.replaceChildren()
  bookmarks.forEach(entry => {
    const {path, note} = entry
    const info = describe(path)
    const row = element('div', 'item', '')
    const jump = element('button', 'jump', '')
    jump.title = displayPath(path)
    if (samePath(path, selectedPath)) jump.setAttribute('aria-current','true')
    const pair = element('span', 'pair', '')
    pair.append(icon('bookmark'),element('b','',label(path)), element('span','val',info.summary))
    jump.append(pair)
    if (info.context) jump.append(element('span', 'context', info.context))
    const route = document.createElement('code')
    writePath(route,path)
    jump.append(route)
    if (note) jump.append(element('span','snippet',note))
    jump.onclick = () => reveal(path)
    const remove = element('button', 'remove', '')
    remove.append(icon('bin'))
    remove.title = '移除書籤 ' + displayPath(path)
    remove.setAttribute('aria-label', remove.title)
    remove.onclick = () => removeBookmark(entry)
    row.append(jump, remove)
    items.append(row)
  })
}
function render() {
  renderCurrent()
  renderList()
  markRows()
}
function selected(path) {
  if (!editor || !Array.isArray(path)) return
  if (samePath(path, selectedPath)) return markRows()
  selectedPath = path.slice()
  render()
}
function readDocument() {
  // Code mode allows incomplete edits while typing. Only export valid JSON.
  return editor.getMode() === 'code' ? JSON.parse(editor.getText()) : editor.get()
}
function refresh() {
  if (!editor) return
  try {
    documentData = readDocument()
  } catch {
    return
  }
  message.textContent = ''
  render()
}
function report(error) {
  message.textContent = '無法讀取 JSON。' + error.message
}
function decorateToolbar() {
  const search = document.querySelector('#editor .jsoneditor-search input')
  if (search) {
    search.placeholder = '搜尋'
    search.setAttribute('aria-label', '搜尋欄位或值')
  }
  const labels = {'expand-all':'全部展開', 'collapse-all':'全部收合', undo:'復原 (Ctrl+Z)', redo:'重做 (Ctrl+Shift+Z)', sort:'排序', transform:'篩選與轉換', modes:'切換 Tree / Code', format:'格式化', compact:'壓縮', repair:'修復 JSON', next:'下一筆', previous:'上一筆', refresh:'搜尋'}
  for (const [key, title] of Object.entries(labels)) {
    const button = document.querySelector('#editor .jsoneditor-menu button.jsoneditor-' + key)
    if (button) button.title = title
  }
}
function scrollToField(node) {
  if (!node) return
  const row = node.dom?.tr
  const cell = node.dom?.value || node.dom?.field || row
  if (!row?.isConnected || !cell) return
  row.scrollIntoView({block:'center', inline:'nearest'})
  cell.scrollIntoView({block:'nearest', inline:'nearest'})
}
function showTreePosition() {
  if (editor.getMode() !== 'tree' || describe(selectedPath).missing) return
  const node = treeNode(selectedPath)
  if (!node) return
  node.expandPathToNode()
  markRows()
  scrollToField(node)
}
function reveal(path) {
  try {
    documentData = readDocument()
    selectedPath = path.slice()
    if (editor.getMode() !== 'tree') editor.setMode('tree')
    message.textContent = ''
    openList(false)
    render()
    showTreePosition()
  } catch (error) { report(error) }
}
function openList(show) {
  byId('saved').classList.toggle('shown', show)
  byId('showList').setAttribute('aria-expanded', String(show))
}
function openActions(show) {
  byId('actions').classList.toggle('shown', show)
  byId('filesToggle').setAttribute('aria-expanded', String(show))
}
function clearNotice() {
  clearTimeout(closeNotice)
  byId('notice').hidden = true
  lastRemoval = null
}
function removeBookmark(entry) {
  const index = bookmarks.indexOf(entry)
  if (index === -1) return
  clearNotice()
  lastRemoval = {entry, index}
  bookmarks.splice(index,1)
  byId('notice').hidden = false
  closeNotice = setTimeout(clearNotice, 5500)
  render()
}
byId('restore').onclick = () => {
  if (!lastRemoval) return
  const {entry,index} = lastRemoval
  bookmarks.splice(index,0,entry)
  clearNotice()
  render()
}
byId('toggle').onclick = () => {
  const entry = bookmarkAt(selectedPath)
  if (entry) return removeBookmark(entry)
  clearNotice()
  bookmarks.push({path:selectedPath.slice(), note:''})
  render()
  if (!mobile.matches) notes.focus({preventScroll:true})
}
notes.oninput = () => {
  const entry = bookmarkAt(selectedPath)
  if (entry) {
    entry.note = notes.value
    renderList()
  }
}
byId('locate').onclick = () => reveal(selectedPath)
byId('filesToggle').onclick = () => {
  openList(false)
  openActions(!byId('actions').classList.contains('shown'))
}
byId('actions').onclick = () => openActions(false)
byId('showList').onclick = () => openList(!byId('saved').classList.contains('shown'))
byId('closeList').onclick = () => openList(false)
document.addEventListener('click', event => {
  if (!event.target.closest('#filesToggle, #actions')) openActions(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    openActions(false)
    openList(false)
  }
})
mobile.addEventListener('change',() => {openActions(false); openList(false)})
function validPath(path) {
  return Array.isArray(path) && path.every(key => typeof key === 'string' || (Number.isInteger(key) && key >= 0))
}
function isWork(data) {
  return data?.format === format && Object.hasOwn(data,'document') &&
    typeof data.filename === 'string' && validPath(data.selectedPath) &&
    Array.isArray(data.bookmarks) && data.bookmarks.every(item => validPath(item?.path) && typeof item.note === 'string')
}
async function loadFile(input, work) {
  const file = input.files[0]
  if (!file) return
  input.value = ''
  try {
    const data = JSON.parse((await file.text()).replace(/^\uFEFF/,''))
    if (work && !isWork(data)) throw new Error('請選擇用「匯出工作檔」儲存的 JSON 工作檔。')
    const source = work ? data.document : data
    editor.set(source)
    if (editor.getMode() !== 'tree') editor.setMode('tree')
    documentData = source
    selectedPath = work ? data.selectedPath : []
    bookmarks = work ? data.bookmarks : []
    filename.textContent = work ? data.filename : file.name
    filename.title = filename.textContent
    message.textContent = ''
    clearNotice()
    openList(false)
    render()
    showTreePosition()
  } catch (error) { report(error) }
}
function download(work) {
  try {
    documentData = readDocument()
    const name = filename.textContent
    const value = work ? {format,filename:name,document:documentData,bookmarks,selectedPath} : documentData
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}))
    link.download = work ? name.replace(/\.json$/i,'') + '.work.json' : name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href),1000)
    message.textContent = ''
  } catch (error) { report(error) }
}
byId('open').onclick = () => byId('file').click()
byId('file').onchange = () => loadFile(byId('file'),false)
byId('openWork').onclick = () => byId('workFile').click()
byId('workFile').onchange = () => loadFile(byId('workFile'),true)
byId('download').onclick = () => download(false)
byId('exportWork').onclick = () => download(true)

editor = new JSONEditor(byId('editor'), {
  mode:'tree', modes:['tree','code'], language:'en', history:true, search:true, navigationBar:false,
  onEvent(node,event) {
    if (event.type === 'focus' || event.type === 'click') selected(node.path)
  },
  onSelectionChange(start) {
    if (start) selected(start.path)
  },
  onClassName({path}) { return 'depth-' + Math.min(path.length,10) },
  onExpand() { requestAnimationFrame(markRows) },
  onChange: refresh,
  onError: report,
  onModeChange() {
    requestAnimationFrame(() => {
      decorateToolbar()
      refresh()
      showTreePosition()
    })
  }
},sample)
decorateToolbar()
editor.expandAll()
render()

if (mobile.matches) showTreePosition()
