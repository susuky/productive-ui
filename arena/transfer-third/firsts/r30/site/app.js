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
const editorBox = $('editor')
const main = document.querySelector('main')
const panel = document.querySelector('aside')
const small = matchMedia('(max-width:780px)')
const note = $('note')
const format = 'jsoneditor-bookmarks/1'
let content = sample
let selected = ['branches',0,'stops',0,'books',0,'copies']
let marks = []
let removed = null
let currentNode
let invalid = false
let editor

// Use typed segments. An array index and an object key "0" are different fields.
const key = path => JSON.stringify(path)
const same = (a,b) => key(a) === key(b)
const bookmark = path => marks.find(mark => same(mark.path,path))
const object = value => value !== null && typeof value === 'object'
function read(path) {
  let value = content
  for (const part of path) {
    if (!object(value) || Array.isArray(value) !== (typeof part === 'number') ||
        !Object.hasOwn(value,part)) return undefined
    value = value[part]
  }
  return value
}
const segment = part => typeof part === 'number' ? '[' + part + ']' :
  /^[a-zA-Z_$][\w$]*$/.test(part) ? '.' + part : '[' + JSON.stringify(part) + ']'
const fieldName = path => !path.length ? '$' : typeof path.at(-1) === 'number' ?
  segment(path.at(-1)) : path.at(-1) === '' ? '""' : path.at(-1)
function make(tag,cls,text) {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (text != null) el.textContent = text
  return el
}
function writePath(target,path) {
  target.replaceChildren('$')
  for (const part of path) {
    const text = segment(part)
    if (typeof part === 'string') target.append(make('wbr'))
    target.append(typeof part === 'number' ? make('b','',text) : text)
  }
}
function showValue(target,path) {
  const value = read(path)
  target.dataset.type = value === undefined ? 'missing' : value === null ? 'null' :
    Array.isArray(value) ? 'array' : typeof value
  target.textContent = value === undefined ? '欄位已不存在' :
    Array.isArray(value) ? '[' + value.length + ']' :
    object(value) ? '{' + Object.keys(value).length + '}' : JSON.stringify(value)
}
function labelOf(obj) {
  if (!object(obj)) return
  for (const attr of ['title','name','label','id']) {
    if (typeof obj[attr] === 'string' && obj[attr].trim()) return obj[attr]
  }
}
function context(path) {
  const names = []
  let obj = content
  for (let n = 0; n <= path.length && object(obj); n++) {
    const label = labelOf(obj)
    if (label) names.push(label)
    if (n < path.length) obj = obj[path[n]]
  }
  return names
}
function related() {
  const [section,branch,stops,stop,books,index,property] = selected
  if (selected.length !== 7 || section !== 'branches' || stops !== 'stops' ||
      books !== 'books' || !Array.isArray(content?.branches)) return []
  const title = read(selected.slice(0,-1))?.title
  if (typeof title !== 'string' || !title) return []
  const matches = []
  content.branches.forEach((part,i) => {
    if (Array.isArray(part?.stops)) part.stops.forEach((location,j) => {
      if (i === branch && j === stop) return
      if (Array.isArray(location?.books)) location.books.forEach((book,k) => {
        const path = [section,i,stops,j,books,k,property]
        if (book?.title === title && Object.hasOwn(book,property) && !bookmark(path)) matches.push(path)
      })
    })
  })
  return matches
}
function alertUser(text = '') {
  $('notice').hidden = !text
  $('message').textContent = text
}
function announce(text) { $('status').textContent = text }
$('dismiss').onclick = () => alertUser()

function entry(path,mark) {
  const button = make('button','entry')
  const names = context(path)
  const title = names.length ? names.join(' › ') : fieldName(path)
  const icon = document.querySelector(mark ? '#toggle svg' : '#locate svg').cloneNode(true)
  if (mark) icon.classList.add('pin')
  const headline = make('span','name',title)
  const value = make('code','result')
  const location = make('code','path')
  showValue(value,path)
  writePath(location,path)
  button.append(icon,headline,value,location)
  if (mark) {
    mark.preview = make('span','preview',mark.note)
    button.append(mark.preview)
  }
  if (same(selected,path)) button.setAttribute('aria-current','location')
  button.onclick = () => goTo(path,true)
  return button
}
function drawList() {
  const list = $('list')
  const index = [...list.children].indexOf(document.activeElement)
  for (const counter of document.querySelectorAll('.count')) counter.textContent = marks.length
  $('empty').hidden = marks.length > 0
  list.replaceChildren(...marks.map(mark => entry(mark.path,mark)))
  const others = related()
  $('related').hidden = others.length === 0
  $('alternatives').replaceChildren(...others.map(path => entry(path)))
  if (index >= 0 && !small.matches) list.children[index]?.focus({preventScroll:true})
}
function drawPanel() {
  const mark = bookmark(selected)
  const toggle = $('toggle')
  toggle.setAttribute('aria-pressed',Boolean(mark))
  toggle.classList.toggle('primary',!mark)
  toggle.querySelector('span').textContent = mark ? '移除書籤' : '加入書籤'
  toggle.disabled = !mark && (invalid || read(selected) === undefined)
  $('restore').hidden = !removed
  const location = $('context')
  location.replaceChildren()
  const names = context(selected)
  names.forEach((name,index) => {
    if (index) location.append(make('span','crumb','›'))
    location.append(make(index === names.length - 1 ? 'strong' : 'span','',name))
  })
  $('field').textContent = fieldName(selected)
  showValue($('value'),selected)
  $('locate').disabled = read(selected) === undefined
  writePath($('path'),selected)
  $('notes').hidden = !mark
  if (note.value !== (mark?.note ?? '')) {
    note.value = mark?.note ?? ''
    note.setSelectionRange(0,0)
    note.scrollTop = 0
  }
  drawList()
}
function openList(open) {
  main.classList.toggle('list-open',open)
  $('listSwitch').setAttribute('aria-expanded',open)
  editorBox.inert = open
  if (small.matches) panel.scrollTop = 0
}
$('listSwitch').onclick = () => openList(!main.classList.contains('list-open'))
small.addEventListener('change',() => {
  closeMenus()
  openList(false)
  if (isTree()) requestAnimationFrame(() => reveal(currentNode))
})

// Keep the Tree node while editing so a renamed key follows the same bookmark.
function isTree() { return editor?.getMode() === 'tree' }
function nodeFor(path) {
  if (isTree() && read(path) !== undefined) return editor.node?.findNodeByPath(path)
}
function bindNodes() {
  currentNode = nodeFor(selected)
  for (const mark of marks) mark.node = nodeFor(mark.path)
}
function livePath(node,path) {
  if (node && isTree()) {
    const next = node.getPath()
    if (nodeFor(next) === node) return next
  }
  return path
}
function decorateRows() {
  if (!isTree()) return
  const selectedKey = key(selected)
  const pinned = new Set(marks.map(m => key(m.path)))
  for (const row of editor.tbody.rows) {
    const path = row.node?.getPath?.()
    if (!path) continue
    const id = key(path)
    row.classList.toggle('marked-now',id === selectedKey)
    row.classList.toggle('has-mark',pinned.has(id))
    row.style.setProperty('--level',path.length)
    const box = row.querySelector('input[type=checkbox]')
    if (box) box.setAttribute('aria-label',fieldName(path))
  }
}
function setupTree() {
  if (!isTree()) return
  const search = editorBox.querySelector('.jsoneditor-search input')
  search.placeholder = '搜尋'
  search.setAttribute('aria-label','搜尋欄位與值')
  editorBox.querySelector('.jsoneditor-refresh').setAttribute('aria-label','重新搜尋')
  bindNodes()
  decorateRows()
}
function reveal(node,force = false) {
  const row = node?.dom?.tr
  if (!row?.isConnected || !isTree()) return
  const scroll = editorBox.querySelector('div.jsoneditor-tree')
  const bounds = scroll.getBoundingClientRect()
  const pos = row.getBoundingClientRect()
  if (force || pos.bottom > bounds.bottom - 15 || pos.top < bounds.top + 15) {
    scroll.scrollTop += pos.y - bounds.y - (bounds.height - pos.height) / 2
  }
  const box = node.dom.tree.getBoundingClientRect()
  if (box.left < bounds.left || box.right > bounds.right) {
    scroll.scrollLeft += box.left - bounds.left - 12
  }
}
function select(path) {
  if (!same(selected,path)) {
    selected = path.slice()
    removed = null
    panel.scrollTop = 0
    currentNode = nodeFor(selected)
    drawPanel()
    decorateRows()
  }
}
function locate(force = true) {
  if (!isTree() || read(selected) === undefined) return
  // Reveal a previously bookmarked item beyond the Tree's first page.
  const target = nodeFor(selected)
  for (const node of target?.getNodePath() || []) {
    if (node.parent && node.getIndex() >= node.parent.visibleChilds) {
      node.parent.visibleChilds = node.getIndex() + 1
    }
  }
  if (selected.length) editor.expand({path:selected.slice(0,-1),withPath:true,isExpand:true,recursive:false})
  currentNode = nodeFor(selected)
  // JSONEditor selects every visible descendant when a container is selected.
  if (object(read(selected))) editor.setSelection()
  else editor.setSelection({path:selected})
  if (currentNode) editor._updateTreePath(currentNode.getNodePath())
  decorateRows()
  reveal(currentNode,force)
}
function goTo(path,fromList = false) {
  if (!syncContent()) return
  const wasOpen = main.classList.contains('list-open')
  openList(false)
  select(path)
  if (!isTree()) editor.setMode('tree')
  locate()
  if (read(path) === undefined) alertUser('這個欄位已不存在，可在 Tree 復原變更或移除書籤。')
  else {
    alertUser()
    announce('已定位 ' + path.map(segment).join(''))
  }
  panel.scrollTop = 0
  if (wasOpen) $('listSwitch').focus({preventScroll:true})
  else if (!fromList || document.activeElement === document.body) $('locate').focus({preventScroll:true})
}
$('locate').onclick = () => goTo(selected)
$('toggle').onclick = () => {
  const mark = bookmark(selected)
  if (mark) {
    const index = marks.indexOf(mark)
    marks.splice(index,1)
    removed = {mark,index}
    announce('已移除書籤')
  } else {
    if (!syncContent() || read(selected) === undefined) return
    removed = null
    marks.push({path:selected.slice(),note:'',node:nodeFor(selected)})
    announce('已加入書籤')
  }
  drawPanel()
  decorateRows()
  if (small.matches && main.classList.contains('list-open')) openList(false)
  if (!mark) note.focus({preventScroll:true})
  if (isTree()) reveal(currentNode)
}
$('restore').onclick = () => {
  marks.splice(removed.index,0,removed.mark)
  removed = null
  drawPanel()
  decorateRows()
  $('toggle').focus({preventScroll:true})
  if (isTree()) reveal(currentNode)
  announce('已復原書籤與筆記')
}
note.oninput = () => {
  const mark = bookmark(selected)
  if (mark) {
    mark.note = note.value
    mark.preview.textContent = note.value
  }
}

function syncContent(report = true) {
  try {
    content = isTree() ? editor.get() : JSON.parse(editor.getText())
  } catch {
    invalid = true
    if (report) alertUser('JSON 格式有誤，請在 Code 修正後再試。')
    return false
  }
  if (invalid) alertUser()
  invalid = false
  if (isTree()) {
    selected = livePath(currentNode,selected)
    for (const mark of marks) mark.path = livePath(mark.node,mark.path)
    bindNodes()
  }
  return true
}
function changed() {
  if (syncContent(false)) {
    drawPanel()
    decorateRows()
  } else $('toggle').disabled = !bookmark(selected)
}
// A click on a field or value is not a native multi-row selection.
function handleTreeEvent(event) {
  if (!isTree()) return
  const row = event.target.closest('table.jsoneditor-values')?.parentElement.closest('tr') ??
    event.target.closest('tr')
  const path = row?.node?.getPath?.()
  if (path && !same(selected,path)) {
    syncContent(false)
    select(path)
  }
}
editorBox.addEventListener('focusin',handleTreeEvent)
editorBox.addEventListener('click',handleTreeEvent)
editorBox.addEventListener('input',event => {
  if (isTree() && event.target.closest('table.jsoneditor-values')) queueMicrotask(changed)
})
editor = new JSONEditor(editorBox,{
  mode:'tree', modes:['tree','code'], history:true, search:true, language:'en',
  onNodeName(node) {
    if (node.type === 'object' && typeof node.path.at(-1) === 'number') {
      const name = labelOf(node.value)
      if (name && name.length <= 32) return node.size + ' · ' + name
    }
  },
  onChange() { if (editor) changed() },
  onModeChange(mode) {
    if (!editor) return
    if (mode === 'tree') {
      content = editor.get()
      setupTree()
      locate()
    } else {
      currentNode = null
      for (const mark of marks) mark.node = null
    }
    changed()
  },
  onError(error) { alertUser('請檢查 JSON 格式。' + error.message) }
},sample)
editor.expandAll()
setupTree()
drawPanel()
locate(false)
new MutationObserver(records => {
  if (isTree() && records.some(r => r.target === editor.tbody)) decorateRows()
}).observe(editorBox,{childList:true,subtree:true})

function closeMenus() {
  for (const button of document.querySelectorAll('.menuToggle')) button.setAttribute('aria-expanded','false')
}
document.addEventListener('click',e => {
  const trigger = e.target.closest('.menuToggle')
  const open = trigger?.getAttribute('aria-expanded') === 'false'
  closeMenus()
  if (open) trigger.setAttribute('aria-expanded','true')
})
document.addEventListener('focusin',event => {
  if (!event.target.closest('.tools')) closeMenus()
})
document.addEventListener('keydown',event => {
  if (event.key !== 'Escape') return
  const menu = document.querySelector('.menuToggle[aria-expanded=true]')
  if (menu) { closeMenus(); menu.focus() }
  else if (main.classList.contains('list-open')) { openList(false); $('listSwitch').focus() }
})
function pathValid(path) {
  return Array.isArray(path) && path.every(part =>
    typeof part === 'string' || (Number.isInteger(part) && part >= 0))
}
function unpack(data) {
  if (data?.format !== format || !Object.hasOwn(data,'document') ||
      typeof data.filename !== 'string' || !data.filename || !pathValid(data.selectedPath) ||
      !Array.isArray(data.bookmarks) || !data.bookmarks.every(m =>
        pathValid(m?.path) && typeof m.note === 'string') ||
      new Set(data.bookmarks.map(m => key(m.path))).size !== data.bookmarks.length) {
    throw Error('工作檔格式不符，請選擇由「匯出工作檔」下載的 JSON。')
  }
  return data
}
async function load(input,work) {
  const file = input.files[0]
  if (!file) return
  input.value = ''
  try {
    const data = JSON.parse(await file.text())
    const payload = work ? unpack(data) : { document:data, filename:file.name, selectedPath:[], bookmarks:[] }
    openList(false)
    content = payload.document
    selected = payload.selectedPath
    marks = payload.bookmarks.map(({path,note}) => ({path,note}))
    removed = null
    invalid = false
    $('filename').textContent = payload.filename
    $('filename').title = payload.filename
    document.title = payload.filename + ' · JSONEditor'
    editor.set(content)
    if (!isTree()) editor.setMode('tree')
    setupTree()
    drawPanel()
    alertUser()
    panel.scrollTop = 0
    locate()
    announce((work ? '已匯入工作檔 ' : '已載入 ') + payload.filename)
  } catch (error) {
    alertUser(error instanceof SyntaxError ? '檔案不是有效的 JSON，請檢查格式後再載入。' : error.message)
  }
}
$('open').onclick = () => $('file').click()
$('file').onchange = event => load(event.target,false)
$('importWork').onclick = () => $('workfile').click()
$('workfile').onchange = event => load(event.target,true)
function download(work) {
  if (!syncContent()) return
  const filename = $('filename').textContent
  const data = work ? {
    format, filename, document:content, selectedPath:selected,
    bookmarks:marks.map(({path,note}) => ({path,note}))
  } : content
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  link.download = work ? filename.replace(/\.json$/i,'') + '.work.json' : filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
  alertUser()
}
$('download').onclick = () => download(false)
$('exportWork').onclick = () => download(true)

