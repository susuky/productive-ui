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


// Keep array indices and object keys distinct on every device.
const $ = id => document.getElementById(id)
const format = 'bookmobile-work/1'
const storageKey = format + ':' + location.pathname.replace(/index\.html$/, '')
const narrow = matchMedia('(max-width:850px)')
const plain = (filename, document, selection = []) => ({format,filename,document,selection,bookmarks:[]})
const validPath = path => Array.isArray(path) && path.every(k => typeof k === 'string' || (Number.isInteger(k) && k>=0))
const validWork = w => w?.format===format && typeof w.filename==='string' && Object.hasOwn(w,'document') &&
  validPath(w.selection) && Array.isArray(w.bookmarks) && w.bookmarks.every(b => validPath(b?.path) && typeof b.note==='string')
const equals = (a,b) => a.length===b.length && a.every((k,i) => k===b[i])
const address = path => path.reduce((s,k) => {
  if (typeof k==='number') return s+'['+k+']'
  if (/^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(k)) return s + (s ? '.' : '') + k
  return s+'['+JSON.stringify(k)+']'
}, '') || '$'
const label = path => path.length ? (typeof path.at(-1)==='number' ? '['+path.at(-1)+']' : path.at(-1)||'""') : '$'
const typeOf = v => v===null ? 'null' : Array.isArray(v) ? 'array' : typeof v
function display(v) {
  if (v===undefined) return '欄位已移除'
  if (Array.isArray(v)) return '['+v.length+']'
  if (v && typeof v==='object') return '{'+Object.keys(v).length+'}'
  return JSON.stringify(v)
}
function message(text='') {
  $('message').querySelector('span').textContent = text
  $('message').hidden = !text
}
$('message').querySelector('button').onclick = () => message()
let work = plain('bookmobile.json',sample,['branches',0,'stops',0,'books',0,'copies'])
let removed = null
try {
  const previous = JSON.parse(localStorage.getItem(storageKey))
  if (validWork(previous)) work = previous
} catch { message('目前無法讀取本機紀錄，請使用工作檔。') }

let busy = true
let codeError = false
let treeTargets = []
const editor = new JSONEditor($('editor'), {
  mode:'tree', modes:['tree','code'], language:'en', history:true, search:true,
  onError(error) { message(error.message) },
  onEvent(node,event) {
    if (!busy && (event.type==='focus'||event.type==='click')) selectPath(node.path)
  },
  onChange() {
    if (busy) return
    if (readEditor()) render()
    persist()
  },
  onModeChange() {
    if (busy) return
    treeTargets = []
    installControls()
    if (readEditor()) { render(); if (isTree()) reveal(false) }
  }
},work.document)

function isTree() { return editor.getMode()==='tree' }
function currentMark() { return work.bookmarks.find(b => equals(b.path,work.selection)) }
function info(path) {
  let value = work.document
  const names = []
  for (const key of path) {
    if (value==null || typeof value!=='object' || !Object.hasOwn(value,key) ||
        Array.isArray(value)!==(typeof key==='number')) return {value:undefined,names}
    value = value[key]
    if (value && typeof value==='object' && !Array.isArray(value)) {
      const name = value.title || value.name || value.id
      if (typeof name==='string'||typeof name==='number') names.push(String(name))
    }
  }
  return {value,names}
}
function readEditor() {
  if (isTree()) {
    // A Tree key rename or move preserves the underlying node.
    for (const {holder,key,node} of treeTargets) {
      if (!node) continue
      const moved = node.getPath()
      if (!equals(moved,holder[key]) && editor.node.findNodeByPath(moved)===node) holder[key]=moved
    }
    work.document = editor.get()
  } else {
    try { work.document = JSON.parse(editor.getText()) }
    catch { codeError=true; return false }
  }
  if (codeError) { codeError=false; message() }
  return true
}
function persist() {
  try {
    const payload = codeError ? {...work,draft:editor.getText()} : work
    localStorage.setItem(storageKey,JSON.stringify(payload))
  } catch { message('目前無法儲存到本機，請匯出工作檔保留進度。') }
}
function selectPath(path) {
  if (!validPath(path) || equals(path,work.selection)) return
  readEditor()
  work.selection = path.slice()
  render()
  persist()
}
function installControls() {
  if (!isTree()) return
  const input = $('editor').querySelector('.jsoneditor-search input')
  input.placeholder='搜尋欄位或值'
  input.setAttribute('aria-label','搜尋欄位或值')
  $('editor').querySelector('.jsoneditor-refresh').setAttribute('aria-label','搜尋')
}
function decorateRows() {
  if (!isTree()) return
  for (const row of editor.tbody.rows) {
    const node = row.node
    if (!node?.getPath) continue
    const path = node.getPath()
    if (!path) continue
    row.style.setProperty('--depth',String(path.length))
    row.classList.toggle('here',equals(work.selection,path))
    row.classList.toggle('pinned',work.bookmarks.some(b=>equals(b.path,path)))
    const name = label(path)
    if (node.dom.value?.isContentEditable) node.dom.value.setAttribute('aria-label',name+' 的值')
    if (node.dom.field?.isContentEditable) node.dom.field.setAttribute('aria-label','欄位 '+name)
    row.querySelector('input[type=checkbox]')?.setAttribute('aria-label',name)
    if (node.dom.expand?.classList.contains('jsoneditor-invisible')) {
      node.dom.expand.setAttribute('aria-hidden','true')
      node.dom.expand.tabIndex = -1
    }
  }
}
new MutationObserver(changes => {
  if (changes.some(c => c.target===editor.tbody)) decorateRows()
}).observe($('editor'),{subtree:true,childList:true})
$('editor').addEventListener('click', e => {
  if (!isTree() || busy || e.target.closest('button')) return
  const row = e.target.closest('table.jsoneditor-tree > tbody > tr')
  if (row?.node?.getPath) selectPath(row.node.getPath())
})
function treeNode(path) {
  const node = editor.node?.findNodeByPath(path)
  return node && equals(node.getPath(),path) ? node : null
}
function reveal(focus) {
  const node = treeNode(work.selection)
  if (!node) return
  editor.expand({path:work.selection,isExpand:true,withPath:true,recursive:false})
  editor.setSelection({path:work.selection})
  editor._updateTreePath(node.getNodePath())
  decorateRows()
  if (focus) {
    node.dom.tr.tabIndex = -1
    node.dom.tr.focus({preventScroll:true})
  }
  centerRow()
}
function centerRow() {
  if (!isTree()) return
  const row = treeNode(work.selection)?.dom.tr
  if (!row?.isConnected) return
  const region = editor.scrollableContent
  const frame = region.getBoundingClientRect()
  const target = row.getBoundingClientRect()
  region.scrollTop += target.top-frame.top-(frame.height-target.height)/2
  const value = row.node.dom.value?.getBoundingClientRect()
  if (value && (value.right>frame.right || value.left<frame.left)) {
    region.scrollLeft += value.left-frame.left-frame.width/2
  }
}
function jump(path) {
  if (!readEditor()) return message('請先修正 Code 裡的 JSON 格式，再回到 Tree。')
  busy=true
  work.selection=path.slice()
  if (!isTree()) { editor.setMode('tree'); installControls() }
  busy=false
  closeCatalog()
  render()
  reveal(true)
  persist()
}


function span(parent,className,content,tag='span') {
  const child=document.createElement(tag)
  child.className=className
  child.textContent=content
  parent.append(child)
  return child
}
function rowButton(path,note,related=false) {
  const {value,names}=info(path)
  const button=document.createElement('button')
  button.className='record'
  if (equals(path,work.selection)) button.setAttribute('aria-current','true')
  button.innerHTML='<svg aria-hidden="true"><use href="#'+(related?'right':'bookmark')+'"/></svg>'
  span(button,'',names.join(' › ')||label(path),'b')
  const mini=span(button,value===undefined?'mini lost':'mini',
    (names.length && value!==undefined ? label(path)+' : ' : '')+display(value))
  mini.dataset.type=typeOf(value)
  span(button,'path',address(path),'code')
  if (note) span(button,'preview',note)
  button.onclick=()=>jump(path)
  return button
}
function renderBookmarks() {
  $('marks').replaceChildren(...work.bookmarks.map(b=>rowButton(b.path,b.note)))
  $('empty').hidden=work.bookmarks.length>0
  $('count').textContent=$('show').querySelector('span').textContent=work.bookmarks.length
  $('undoRemove').hidden=!removed
}
// For the bookmobile, bring the other stop's matching title alongside the active field.
function renderMatches() {
  $('related').hidden=true
  const from=work.selection
  const key=from.at(-1)
  if (from.at(-3)!=='books'||typeof key!=='string') return
  const title=info(from.slice(0,-1)).value?.title
  if (typeof title!=='string') return
  const others=[]
  function visit(data,path) {
    if (!data||typeof data!=='object') return
    if (Array.isArray(data)) {
      data.forEach((v,i)=>visit(v,path.concat(i)))
      return
    }
    if (path.at(-2)==='books' && data.title===title && Object.hasOwn(data,key) && !equals(from,path.concat(key)) &&
        !work.bookmarks.some(b=>equals(b.path,path.concat(key)))) {
      others.push(rowButton(path.concat(key),'',true))
    }
    for (const k of Object.keys(data)) visit(data[k],path.concat(k))
  }
  visit(work.document,[])
  $('matches').replaceChildren(...others)
  $('related').hidden=others.length===0
}
function render() {
  if (address(work.selection)!==$('path').textContent) $('current').scrollTop=0
  $('filename').textContent=$('filename').title=work.filename
  const path=work.selection
  const mark=currentMark()
  const {value,names}=info(path)
  $('field').textContent=label(path)
  $('value').textContent=display(value)
  $('value').dataset.type=typeOf(value)
  $('place').textContent=names.join(' › ')
  $('place').hidden=names.length===0
  $('path').textContent=address(path)
  $('current').toggleAttribute('data-missing',value===undefined)
  $('toggle').classList.toggle('saved',Boolean(mark))
  $('toggle').hidden=!mark&&value===undefined
  $('toggle').querySelector('span').textContent=mark?'移除書籤':'加入書籤'
  $('notes').hidden=!mark
  if (mark && $('note').value!==mark.note) $('note').value=mark.note
  if (isTree()) {
    treeTargets=[{holder:work,key:'selection',node:treeNode(path)}]
    for (const b of work.bookmarks) treeTargets.push({holder:b,key:'path',node:treeNode(b.path)})
    decorateRows()
  }
  renderBookmarks()
  renderMatches()
}
$('toggle').onclick=()=>{
  if (!readEditor()) return message('請先修正 Code 裡的 JSON 格式。')
  const existing=currentMark()
  if (existing) {
    const index=work.bookmarks.indexOf(existing)
    removed={index,mark:existing}
    work.bookmarks.splice(index,1)
  } else {
    work.bookmarks.push({path:work.selection.slice(),note:''})
    if (removed && equals(removed.mark.path,work.selection)) removed=null
  }
  render()
  persist()
  if (!existing) $('note').focus({preventScroll:true})
  if (narrow.matches) centerRow()
}
$('undoRemove').onclick=()=>{
  const {index,mark}=removed
  work.bookmarks.splice(index,0,mark)
  removed=null
  jump(mark.path)
}
$('note').oninput=()=>{
  const b=currentMark()
  if (!b) return
  b.note=$('note').value
  renderBookmarks()
  persist()
}

const drops=document.querySelectorAll('.drop')
function closeMenus() { for (const drop of drops) drop.setAttribute('aria-expanded','false') }
for (const drop of drops) drop.onclick=()=>{
  const next=drop.getAttribute('aria-expanded')==='false'
  closeMenus()
  closeCatalog()
  drop.setAttribute('aria-expanded',String(next))
}
function closeCatalog() {
  $('catalog').classList.remove('open')
  $('show').setAttribute('aria-expanded','false')
  $('editor').inert=false
  $('current').inert=false
}
$('show').onclick=()=>{
  $('catalog').classList.add('open')
  $('show').setAttribute('aria-expanded','true')
  $('editor').inert=true
  $('current').inert=true
  $('hide').focus({preventScroll:true})
}
$('hide').onclick=()=>{closeCatalog();$('show').focus()}
document.addEventListener('click',event=>{
  if (!event.target.closest('.drop')) closeMenus()
  if (!event.target.closest('#catalog,#show')) closeCatalog()
})
document.addEventListener('keydown',event=>{
  if (event.key!=='Escape') return
  const active=document.querySelector('.drop[aria-expanded=true]')
  if (active) {closeMenus();active.focus()}
  if ($('catalog').classList.contains('open')) $('hide').click()
})
narrow.onchange=()=>closeCatalog()
window.addEventListener('resize',()=>{
  if (!isTree()) return
  const region=editor.scrollableContent.getBoundingClientRect()
  const row=treeNode(work.selection)?.dom.tr?.getBoundingClientRect()
  if (row&&(row.bottom>region.bottom||row.top<region.top)) centerRow()
})

function load(next,initial=false) {
  busy=true
  removed=null
  work=next
  treeTargets=[]
  closeCatalog()
  if (!initial) {
    if (!isTree()) editor.setMode('tree')
    editor.set(work.document)
  }
  if (work.document===sample) editor.expandAll()
  installControls()
  render()
  reveal(false)
  if (typeof work.draft==='string') {
    editor.setMode('code')
    editor.setText(work.draft)
    delete work.draft
    codeError=true
  } else codeError=false
  busy=false
  if (!initial) persist()
}
function fileAction(input,isWork) {
  $(input).onchange=async e=>{
    const chosen=e.target.files[0]
    if (!chosen) return
    try {
      const json=JSON.parse((await chosen.text()).replace(/^\uFEFF/,''))
      if (isWork&&!validWork(json)) return message('請選擇由「匯出工作檔」下載的 JSON。')
      const next=isWork?json:plain(chosen.name,json)
      message()
      load(next)
    } catch (error) { message('讀取失敗，請檢查 JSON 格式。'+error.message) }
    finally {e.target.value=''}
  }
}
fileAction('file',false)
fileAction('workfile',true)
$('open').onclick=()=>$('file').click()
$('import').onclick=()=>$('workfile').click()
function download(workspace) {
  if (!readEditor()) return message('下載失敗，請先修正 Code 裡的 JSON 格式。')
  persist()
  const data=workspace?work:work.document
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  link.download=workspace?work.filename.replace(/\.json$/i,'')+'.work.json':work.filename
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
$('download').onclick=()=>download(false)
$('export').onclick=()=>download(true)
load(work,true)

