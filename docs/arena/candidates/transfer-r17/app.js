const KEY = 'ceramic-shelves-v1'
const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const icon = id => '<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>'
const coords = p => ({shelfId:p.shelfId, x:p.x, y:p.y})
const size = p => [p.width, p.depth, p.height].join(' × ')+' mm'
const nameOf = p => p.id+' · '+p.name
const shelfOf = (data, id) => data.shelves.find(s=>s.id===id)
const pieceOf = (data, id) => data.pieces.find(p=>p.id===id)
const samePlace = (p, q) => p.shelfId===q.shelfId && p.x===q.x && p.y===q.y
const selected = () => pieceOf(state, active)
const boardOf = id => $$('.board').find(el=>el.dataset.shelfId===id)
const footprintOf = id => $$('.footprint').find(el=>el.dataset.id===id)
const describe = (p, data=state) => shelfOf(data,p.shelfId).name+' · X '+p.x+' · Y '+p.y+' mm'
let state, active, drag, editing, loadError = ''

function conflict(data, piece, place) {
  const {shelfId, x, y} = place
  const shelf = shelfOf(data, shelfId)
  if (!shelf) return 'Choose a shelf.'
  if (piece.height > shelf.clearance) return piece.height+' mm tall. '+shelf.name+' has '+shelf.clearance+' mm clearance.'
  if (![x, y].every(Number.isFinite)) return 'Enter a number for both X and Y.'
  const maxX = shelf.width - piece.width, maxY = shelf.depth - piece.depth
  if (maxX < 0 || maxY < 0) return 'The footprint is larger than '+shelf.name+'.'
  if (x < 0 || y < 0 || x > maxX || y > maxY)
    return 'Outside '+shelf.name+'. Use X 0–'+maxX+' and Y 0–'+maxY+' mm.'
  const other = data.pieces.find(q=>q.id!==piece.id && q.shelfId===shelfId &&
    x < q.x+q.width && x+piece.width > q.x && y < q.y+q.depth && y+piece.depth > q.y)
  if (other) return 'Overlaps '+other.id+' '+other.name+'. Choose a clear spot.'
  return ''
}

function readLoad(raw) {
  const data = JSON.parse(raw)
  if (!Array.isArray(data?.shelves) || !Array.isArray(data.pieces)) throw Error('Choose a ceramic load JSON file.')
  for (const items of [data.shelves, data.pieces]) {
    if (items.some(i=>typeof i?.id!=='string' || !i.id || typeof i.name!=='string' ||
        ![i.width,i.depth].every(v=>Number.isFinite(v) && v>0)) ||
        new Set(items.map(i=>i.id)).size!==items.length) throw Error('Check names, IDs and dimensions.')
  }
  if(data.shelves.some(s=>!Number.isFinite(s.clearance) || s.clearance<0)) throw Error('Check shelf clearance.')
  for (const p of data.pieces) {
    if (!Number.isFinite(p.height) || p.height<0 || typeof p.note!=='string') throw Error('Check the height and note for '+p.id+'.')
    const reason = conflict(data,p,p)
    if (reason) throw Error(p.id+' · '+reason)
  }
  data.history ??= {past:[], future:[]}
  if(!['past','future'].every(k=>Array.isArray(data.history[k]) && data.history[k].every(e=>
    pieceOf(data,e?.id) && ['move','note'].includes(e.kind) && e.before!=null && e.after!=null)))
    throw Error('Check the load history.')
  return data
}

function notice(text='', good=false) {
  $('#notice').classList.toggle('good',good)
  $('#notice').textContent=text
}
function store(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    $('#saved').textContent='Save failed'
    return false
  }
  state=next
  $('#saved').innerHTML=icon('check')+'Saved locally'
  notice()
  return true
}
const writeProblem = 'Could not save. Free browser storage and try again.'

function historyTitle(e) {
  if (!e) return ''
  return ' '+(e.kind==='note'?'note edit for ':'move of ')+e.id+' '+pieceOf(state,e.id).name
}
function refreshHistory() {
  for (const [id,verb,stack] of [['undo','Undo','past'],['redo','Redo','future']]) {
    const button=$('#'+id), entry=state.history[stack].at(-1)
    button.disabled=!entry
    button.title=verb+historyTitle(entry)
    button.setAttribute('aria-label',button.title)
  }
}
function record(p, kind, after) {
  const before = kind==='move' ? coords(p) : p.note
  if(kind==='move' ? samePlace(p,after) : before===after) return true
  const next=structuredClone(state)
  const item=pieceOf(next,p.id)
  if(kind==='move') Object.assign(item,after)
  else item.note=after
  next.history.past.push({id:p.id,kind,before,after})
  next.history.future=[]
  if(!store(next)) return false
  active=p.id
  updatePieces()
  return true
}
function replay(undo) {
  const next=structuredClone(state)
  const change=next.history[undo?'past':'future'].pop()
  if(!change) return
  const p=pieceOf(next,change.id), value=change[undo?'before':'after']
  if(change.kind==='move') {
    const problem=conflict(next,p,value)
    if(problem) return notice(problem)
    Object.assign(p,coords(value))
  } else p.note=value
  next.history[undo?'future':'past'].push(change)
  if(!store(next)) return notice(writeProblem)
  active=p.id
  updatePieces()
  status((undo?'Undid':'Redid')+historyTitle(change)+' · '+describe(p))
  if($('#'+(undo?'undo':'redo')).disabled) $('#'+(undo?'redo':'undo')).focus({preventScroll:true})
}
$('#undo').onclick=()=>replay(true)
$('#redo').onclick=()=>replay(false)

function scaleMark(s) {
  const step=Math.max(1, Math.ceil(Math.max(s.width,s.depth)/7))
  let ticks='<span class="unit">mm</span>'
  for (let x=0;x<=s.width-step*.5;x+=step) ticks+='<span class="axisX" style="left:'+x/s.width*100+'%">'+x+'</span>'
  for (let y=step;y<=s.depth-step*.5;y+=step) ticks+='<span class="axisY" style="top:'+y/s.depth*100+'%">'+y+'</span>'
  ticks+='<span class="axisX" style="left:100%">'+s.width+'</span><span class="axisY" style="top:100%">'+s.depth+'</span>'
  const rules='--w:'+s.width+';--d:'+s.depth+';--stepX:'+step/s.width*100+'%;--stepY:'+step/s.depth*100+'%;--minorX:'+step/s.width*100/3+'%;--minorY:'+step/s.depth*100/3+'%'
  return `<article class="shelf">
    <div class="shelf-head">
      <div class="shelf-title"><span class="number">${esc(s.id)}</span><h2>${esc(s.name)}</h2></div>
      <div class="clearance">${icon('heightIcon')}${s.clearance} mm clearance</div>
    </div>
    <div class="sheet"><div class="board" role="group" data-shelf-id="${esc(s.id)}" style="${rules}"
      aria-label="${esc(s.name)}, ${s.width} × ${s.depth} mm, ${s.clearance} mm clearance">
      <div class="ticks" aria-hidden="true">${ticks}</div>
      <div class="vacant"></div><div class="ghost-layer" aria-hidden="true"></div><div class="bubble" role="status"></div>
    </div></div>
  </article>`
}

function placeStyle(p, s, pos=p) {
  return 'left:'+pos.x/s.width*100+'%;top:'+pos.y/s.depth*100+'%;width:'+p.width/s.width*100+'%;height:'+p.depth/s.depth*100+'%'
}
function render() {
  $('#shelves').innerHTML=state.shelves.map(scaleMark).join('')
  $('h1').textContent=document.title=state.title || 'Ceramic load'
  $('#shelf').replaceChildren(...state.shelves.map(s=>new Option(s.name,s.id)))
  $('#pick').replaceChildren(...state.pieces.map(p=>new Option(nameOf(p),p.id)))
  $('#position').hidden=$('#inventory').hidden=!state.pieces.length
  $('#empty').hidden=!!state.pieces.length
  $('#pieces').replaceChildren()
  for (const p of state.pieces) {
    const button=document.createElement('button')
    button.className='footprint'
    button.dataset.id=p.id
    button.innerHTML=ceramic(p)+'<span class="id">'+esc(p.id)+'</span>'
    boardOf(p.shelfId).append(button)
    const article=document.createElement('article')
    article.className='piece'
    article.innerHTML=`<button type="button" class="select-piece" data-select="${esc(p.id)}">
      <span class="mini">${ceramic(p,true)}</span>
      <span><strong>${esc(p.name)}</strong><span class="dimensions">${esc(p.id)} · ${size(p)}</span><span class="location"></span></span>
    </button>
    <button type="button" data-note="${esc(p.id)}" title="Note ${esc(p.id)}" aria-label="Note ${esc(p.id)}">${icon('pen')}</button>
    <p></p>`
    $('#pieces').append(article)
  }
  updatePieces()
}
function updatePieces() {
  $$('.piece').forEach((el,i)=>{
    const p=state.pieces[i], button=footprintOf(p.id), board=boardOf(p.shelfId)
    if(button.parentNode!==board) board.append(button)
    button.style.cssText=placeStyle(p,shelfOf(state,p.shelfId))
    button.title=nameOf(p)+' · '+size(p)+' · '+describe(p)
    button.setAttribute('aria-label',button.title)
    el.querySelector('.location').textContent=describe(p)
    el.querySelector('p').textContent=p.note || 'Add note'
    el.querySelector('p').onclick=()=>el.querySelector('[data-note]').click()
  })
  for (const board of $$('.board')) board.querySelector('.vacant').textContent=board.querySelector('.footprint')?'':'Empty shelf'
  refreshHistory()
  select(active)
}
function select(id) {
  active=id
  clearPreview()
  status()
  const p=selected()
  if(!p) return
  for (const el of $$('.footprint, [data-select]')) el.setAttribute('aria-pressed',String((el.dataset.id || el.dataset.select)===id))
  $('#pick').value=p.id
  $('#picked').textContent=nameOf(p)
  $('#portrait').innerHTML=ceramic(p,true)
  $('#size').textContent=size(p)
  $('#shelf').value=p.shelfId
  $('#x').value=p.x
  $('#y').value=p.y
}

function status(text='',bad=false) {
  $('#feedback').textContent=text
  $('#feedback').classList.toggle('bad',bad)
}
function clearPreview() {
  $$('.ghost-layer,.bubble').forEach(el=>el.replaceChildren())
}
function bubble(board, text, bad, high) {
  const el=board.querySelector('.bubble')
  el.textContent=text
  el.className='bubble'+(bad?' bad':'')+(high?' high':'')
}
function attempt(place, onBoard=false) {
  const p=selected()
  clearPreview()
  const issue=conflict(state,p,place)
  if(issue || !record(p,'move',place)) {
    const reason=issue || writeProblem
    status(reason,true)
    if(onBoard) {
      const s=shelfOf(state,place.shelfId)
      bubble(boardOf(s.id),reason,true,place.y+p.depth/2>s.depth/2)
    }
    return
  }
  select(p.id)
}
function fromFields() {
  return {shelfId:$('#shelf').value,x:$('#x').valueAsNumber,y:$('#y').valueAsNumber}
}
function preview(place, onBoard) {
  clearPreview()
  const p=selected(), s=shelfOf(state,place.shelfId), board=boardOf(s.id)
  const issue=conflict(state,p,place)
  if(Number.isFinite(place.x) && Number.isFinite(place.y) && !samePlace(place,p))
    board.querySelector('.ghost-layer').innerHTML='<div class="ghost'+(issue?' bad':'')+'" style="'+placeStyle(p,s,place)+'">'+ceramic(p)+'</div>'
  if(onBoard) bubble(board,issue || 'X '+place.x+' · Y '+place.y+' mm',!!issue,place.y+p.depth/2>s.depth/2)
  else status(issue,!!issue)
}
$('#pick').onchange=e=>select(e.target.value)
$('#position').oninput=e=>{if(e.target.id!=='pick') preview(fromFields(),false)}
$('#position').onsubmit=e=>{e.preventDefault();attempt(fromFields())}
$('#position').onkeydown=e=>{if(e.key==='Escape') select(active)}

function targetAt(e) {
  const board=$$('.board').find(el=>{
    const r=el.getBoundingClientRect()
    return e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom
  })
  if(!board) return null
  const rect=board.getBoundingClientRect(), s=shelfOf(state,board.dataset.shelfId)
  return {shelfId:s.id,
    x:Math.round((e.clientX-rect.left)*s.width/rect.width-drag.dx),
    y:Math.round((e.clientY-rect.top)*s.depth/rect.height-drag.dy)}
}

$('#shelves').onpointerdown=e=>{
  const el=e.target.closest('.footprint')
  if(!el || !e.isPrimary || e.button!==0 || drag) return
  select(el.dataset.id)
  const rect=el.getBoundingClientRect(), p=selected()
  el.setPointerCapture(e.pointerId)
  drag={el, id:e.pointerId, sx:e.clientX,sy:e.clientY,
    dx:(e.clientX-rect.left)*p.width/rect.width,
    dy:(e.clientY-rect.top)*p.depth/rect.height}
}
$('#shelves').onpointermove=e=>{
  if(!drag || e.pointerId!==drag.id) return
  if(!drag.moved && Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<(e.pointerType==='touch'?3:.5)) return
  drag.moved=true
  drag.el.classList.add('dragging')
  const target=targetAt(e)
  if(target) preview(target,true)
  else {
    clearPreview()
    bubble(boardOf(selected().shelfId),'Drop inside a shelf.',true,false)
  }
}
function stopDrag() {
  if(!drag) return
  drag.el.classList.remove('dragging')
  if(drag.el.hasPointerCapture(drag.id)) drag.el.releasePointerCapture(drag.id)
  drag=null
  clearPreview()
}
$('#shelves').onpointerup=e=>{
  if(!drag || e.pointerId!==drag.id) return
  const target=targetAt(e), moved=drag.moved
  stopDrag()
  if(!moved) return
  if(target) attempt(target,true)
  else {
    const text='Outside the shelves. Drop inside a shelf.'
    bubble(boardOf(selected().shelfId),text,true,false)
    status(text,true)
  }
}
$('#shelves').onpointercancel=$('#shelves').onlostpointercapture=stopDrag
$('#shelves').onclick=e=>{
  const button=e.target.closest('.footprint')
  if(button && e.detail===0) select(button.dataset.id)
}
const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
document.addEventListener('keydown',e=>{
  if(e.isComposing || $('#note').open || e.target.matches('input,select,textarea')) return
  if(e.key==='Escape') {stopDrag();select(active);return}
  if(drag) return
  if((e.ctrlKey||e.metaKey) && ['z','y'].includes(e.key.toLowerCase())) {
    e.preventDefault()
    replay(e.key.toLowerCase()==='z' && !e.shiftKey)
  } else if(e.target.matches('.footprint') && arrows[e.key]) {
    e.preventDefault()
    select(e.target.dataset.id)
    const [dx,dy]=arrows[e.key], step=e.shiftKey?10:1, p=selected()
    attempt({shelfId:p.shelfId,x:p.x+step*dx,y:p.y+step*dy},true)
  }
})

$('#pieces').onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn) return
  if(btn.dataset.select) {
    select(btn.dataset.select)
    footprintOf(active).focus({preventScroll:true})
    boardOf(selected().shelfId).scrollIntoView({block:'nearest'})
    return
  }
  editing=btn.dataset.note
  const p=pieceOf(state,editing)
  $('#note-title').textContent=nameOf(p)
  $('#note textarea').value=p.note
  $('#note-error').textContent=''
  $('#note').showModal()
}
$('#note form').onsubmit=e=>{
  if(e.submitter?.value!=='save') return
  if(!record(pieceOf(state,editing),'note',$('#note textarea').value)) {
    e.preventDefault()
    $('#note-error').textContent=writeProblem
  }
}
$('#download').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
  link.download='ceramic-load.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
$('#open').onclick=$('#load-empty').onclick=()=>$('#import').click()
$('#import').onchange=async e=>{
  const file=e.target.files[0]
  if(!file) return
  e.target.value=''
  let data
  try {data=readLoad(await file.text())}
  catch(err) {return notice('Could not open load. '+(err instanceof SyntaxError?'Choose valid JSON.':err.message))}
  if(!store(data)) return notice(writeProblem)
  active=state.pieces[0]?.id
  render()
  notice('Opened '+file.name,true)
}
try {
  const raw=localStorage.getItem(KEY)
  if(raw) {
    state=readLoad(raw)
    $('#saved').innerHTML=icon('check')+'Saved locally'
  }
} catch(e) {
  loadError='Could not open the saved load. Open its JSON file to continue.'
}
if(!state) state=readLoad(JSON.stringify(LOAD_INITIAL))
active=state.pieces[0]?.id
render()
notice(loadError)
