import {icon, symbols, illustration} from './art.js'

const $ = id => document.getElementById(id)
const key = 'fieldbook-fossils-v1'
const mobile = matchMedia('(max-width: 860px)')
const search = $('query')
const group = $('group')
const compact = matchMedia('(max-width:620px)')
const updatePrompt = () => { search.placeholder = compact.matches ? 'Search specimens' : 'Search name, ID, site or formation' }
compact.onchange=updatePrompt
updatePrompt()
const editor = $('editor')
const length = $('edit-length')
const width = $('edit-width')
const note = $('edit-note')
const drafts = new Map()
const text = (id,value) => { $(id).textContent = value }
const values = ({lengthMm,widthMm,note}) => ({lengthMm,widthMm,note})
const stringify = obj=>JSON.stringify(obj)
const record = id => catalog.specimens.find(s=>s.id === id)
const tray = () => catalog.tray.map(record).filter(Boolean)
const inTray = id => catalog.tray.includes(id)
const focused = () => document.activeElement
const escape = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
let catalog, selected, comparing = false, listScroll = 0
let lastSelection
document.body.insertAdjacentHTML('afterbegin',symbols)
for(const slot of document.querySelectorAll('[data-icon]')) slot.innerHTML=icon(slot.dataset.icon)

function download(filename, data) {
  const link = document.createElement('a')
  link.download = filename+'.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)], {type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}

function commit(next, failure) {
  try {
    localStorage.setItem(key,stringify(next))
    catalog = next
    text('problem','')
    return true
  } catch {
    text(failure,'Could not save. Allow browser storage or free up space and try again.')
    $(failure).scrollIntoView({block:'nearest'})
    return false
  }
}

function results(){
  if(comparing) return tray()
  const term = search.value.trim().toLowerCase()
  return catalog.specimens.filter(s=>
    (!group.value || group.value === s.group) &&
    [s.id,s.taxon,s.locality,s.formation].some(v=>v.toLowerCase().includes(term)))
}

function updatePick(button, id, full=false){
  const picked = inTray(id)
  const action = picked?'Remove from tray':'Add to tray'
  button.innerHTML = icon(picked ? (comparing || full?'remove':'check'):'plus')+(full?action:'')
  button.setAttribute('aria-label',full?action+' '+id:picked?'Remove '+id+' from tray':'Add '+id+' to tray')
  button.title=action
  button.classList.toggle('picked',picked)
  button.onclick=()=>toggle(id)
}

function toggle(id){
  const remove = inTray(id)
  const index = catalog.tray.indexOf(id)
  const ids = remove? catalog.tray.filter(p=>p!==id):[...catalog.tray,id]
  if(!commit({...catalog,tray:ids},'problem')) return
  text('tray-count',ids.length)
  text('announcement',id+(remove?' removed from tray. ':' added to tray. ')+ids.length+' selected.')
  if(comparing) {
    const next = ids[Math.min(index, ids.length-1)]
    if(selected===id) selected = next
    if(document.body.classList.contains('open')) closeDetail(false)
    render()
    const nextRow = row(next)
    ;(nextRow?.querySelector('.pick') ?? $('back')).focus()
  } else {
    updatePick(row(id).querySelector('.pick'),id)
    if(id===selected) updatePick($('mobile-pick'),id,true)
  }
}
const row = id=>Array.from($('records').children).find(el=>el.dataset.id===id)
const currentButton = ()=>row(selected)?.querySelector('.inspect')

function render(){
  const items = results()
  if(!items.some(s=>s.id===selected)) selected = items[0]?.id
  document.body.classList.toggle('comparing',comparing)
  $('catalog-tab').setAttribute('aria-pressed',String(!comparing))
  $('tray-tab').setAttribute('aria-pressed',String(comparing))
  $('filters').hidden = comparing
  $('tray-tools').hidden = !comparing
  $('empty').hidden = !!items.length
  $('headings').hidden = !items.length
  $('export').disabled = !items.length
  text('total',catalog.specimens.length)
  text('tray-count',catalog.tray.length)
  text('count',items.length+' of '+catalog.specimens.length)
  text('return-label',comparing?'Tray':'Catalog')
  text('empty-title',comparing?'Your tray is empty':'No matching specimens')
  text('hint',comparing?'Use + in the catalog to pick specimens for comparison.':'Try a different name, site or group.')
  $('reset').hidden = comparing
  // One scale across both columns, preserved through searches and tray changes.
  const max = Math.ceil(Math.max(...catalog.specimens.flatMap(s=>[s.lengthMm,s.widthMm]))/10)*10
  function measure(label,n) {
    return `<span class="measure"><span class="short">${label} </span>${n}<span class="short"> mm</span><span class="track"><i style="width:${100*(n/max)}%"></i></span></span>`
  }
  $('records').replaceChildren(...items.map(s=>{
    const li = document.createElement('li')
    li.dataset.id=s.id
    li.innerHTML = `<button class="inspect" aria-controls="detail">
      <span class="thumb">${illustration(s.group)}</span>
      <span class="tag">${escape(s.id)}</span>
      <span class="species"><em>${escape(s.taxon)}</em><span>${escape(s.locality)}</span></span>
      ${measure('L',s.lengthMm)}${measure('W',s.widthMm)}
    </button><button class="pick"></button>`
    const inspect = li.querySelector('.inspect')
    inspect.value=s.id
    inspect.setAttribute('aria-description',`${s.id}, ${s.taxon}, ${s.locality}, length ${s.lengthMm} mm, width ${s.widthMm} mm`)
    inspect.onclick=()=>{
      if(mobile.matches){
        listScroll=scrollY
        document.body.classList.add('open')
      }
      selected = s.id
      show()
      if(mobile.matches){
        scrollTo(0,0)
        $('close').focus({preventScroll:true})
      }
    }
    updatePick(li.querySelector('.pick'),s.id)
    return li
  }))
  show()
}

function closeDetail(restore=true) {
  document.body.classList.remove('open')
  scrollTo(0,listScroll)
  if(restore) currentButton()?.focus({preventScroll:true})
}
function show(){
  const s = record(selected)
  $('detail').hidden=!s
  if(!s) return
  for(const button of document.querySelectorAll('.inspect')) {
    if(button.value===selected) button.setAttribute('aria-current','true')
    else button.removeAttribute('aria-current')
  }
  $('figure').innerHTML=illustration(s.group)
  text('identity',s.taxon)
  text('accession',s.id)
  text('kind',s.group)
  text('locality',s.locality)
  text('formation',s.formation)
  text('age',s.age)
  text('length',s.lengthMm+' mm')
  text('width',s.widthMm+' mm')
  text('ratio',(s.lengthMm/s.widthMm).toFixed(3))
  text('note',s.note || '—')
  updatePick($('mobile-pick'),s.id,true)
  const edits = catalog.history.filter(e=>e.id===s.id).reverse()
  $('no-history').hidden=!!edits.length
  text('edits',edits.length)
  $('history').replaceChildren(...edits.map(e=>{
    const li=document.createElement('li')
    const entry=(label,v)=>`<p><b>${label}</b>${v.lengthMm} × ${v.widthMm} mm<span>${escape(v.note)}</span></p>`
    li.innerHTML=`<time>${escape(e.editedAt)}</time>${entry('Before',e.before)}${entry('After',e.after)}`
    return li
  }))
  editor.hidden=true
  $('reading').hidden=false
  text('feedback','')
  text('edit-label',drafts.has(selected)?'Resume edit':'Edit record')
  if(lastSelection!==selected) $('detail').scrollTop=0
  lastSelection=selected
}

function switchMode(mode){
  comparing=mode
  render()
  scrollTo(0,0)
}
$('catalog-tab').onclick=()=>switchMode(false)
$('tray-tab').onclick=()=>switchMode(true)
$('back').onclick=()=>{switchMode(false);$('catalog-tab').focus()}
$('reset').onclick=()=>{search.value='';group.value='';render();search.focus()}
search.oninput=group.onchange=render
$('close').onclick=()=>closeDetail()
mobile.onchange=()=>{
  if(!mobile.matches)document.body.classList.remove('open')
  else if(!editor.hidden || $('detail').contains(focused())) {
    listScroll=scrollY
    document.body.classList.add('open')
  }
}
$('edit').onclick=()=>{
  const s=drafts.get(selected)??record(selected)
  length.value=s.lengthMm
  width.value=s.widthMm
  note.value=s.note
  text('error','')
  for(const input of [length,width])input.removeAttribute('aria-invalid')
  editor.hidden=false
  $('reading').hidden=true
  length.focus()
  editor.scrollIntoView({block:'nearest'})
}
editor.oninput=()=>{
  drafts.set(selected,{lengthMm:length.value,widthMm:width.value,note:note.value})
  if($('error').textContent) validate()
}
function validate(){
  const bad = [length,width].filter(el=>!(el.valueAsNumber>0))
  for(const el of [length,width]) el.setAttribute('aria-invalid',String(bad.includes(el)))
  const labels = bad.map(el=>el===length?'length':'width')
  text('error',bad.length?'Enter a positive '+labels.join(' and ')+' in mm.':'')
  return bad[0]
}
function finish(message) {
  drafts.delete(selected)
  if(message) render()
  else show()
  text('feedback',message)
  $('edit').focus({preventScroll:true})
  $('reading').scrollIntoView({block:'nearest'})
}
$('cancel').onclick=()=>finish('')
editor.onsubmit=e=>{
  e.preventDefault()
  const invalid=validate()
  if(invalid){invalid.focus();return}
  const before = values(record(selected))
  const after={lengthMm:length.valueAsNumber,widthMm:width.valueAsNumber,note:note.value}
  if(stringify(before)===stringify(after)){finish('Unchanged');return}
  const next={...catalog,
    specimens:catalog.specimens.map(s=>s.id===selected?{...s,...after}:s),
    history:[...catalog.history,{id:selected,editedAt:new Date().toISOString(),before,after}]}
  if(commit(next,'error')) finish('Saved')
}

$('download').onclick=()=>download('fieldbook',{specimens:catalog.specimens,history:catalog.history})
$('export').onclick=()=>download('fieldbook-tray',{specimens:tray()})
function setCatalog(data){
  catalog={...data,tray:[...new Set(data.tray??[])].filter(id=>data.specimens.some(s=>s.id===id))}
  const filter=group.value
  group.options.length=1
  for(const value of new Set(data.specimens.map(s=>s.group))) group.add(new Option(value,value))
  group.value=filter
  render()
}
try{
  const saved = localStorage.getItem(key)
  setCatalog(saved?JSON.parse(saved):await (await fetch('specimens.json')).json())
  $('loading').hidden=true
  addEventListener('storage',e=>{
    if(e.key!==key || !e.newValue)return
    const editing=!editor.hidden
    const id=selected
    setCatalog(JSON.parse(e.newValue))
    if(!selected)closeDetail(false)
    if(editing && selected===id){
      editor.hidden=false
      $('reading').hidden=true
    }
  })
}catch(err){
  text('loading','Could not load the catalog. Reload to try again.')
  for(const el of document.querySelectorAll('button, input, select'))el.disabled=true
  console.error(err)
}

