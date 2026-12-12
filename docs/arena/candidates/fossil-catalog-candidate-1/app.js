import { plate } from './plates.js'

const $ = id => document.getElementById(id)
const key = 'fieldbook-fossils-v1', trayKey = 'fieldbook-tray-v1'
const small = matchMedia('(max-width: 639px)')
const narrow = matchMedia('(max-width: 840px)')
const search = $('query'), group = $('group'), editor = $('editor')
const length = $('edit-length'), width = $('edit-width'), note = $('edit-note')
const drafts = new Map()
const positions = {catalog:0, tray:0}
const selected = {catalog:null, tray:null}
let catalog, picks = [], mode = 'catalog', expanded = false
const inTray = () => mode === 'tray'
const current = () => catalog.specimens.find(s => s.id === selected[mode])
const trayRecords = () => picks.map(id => catalog.specimens.find(s => s.id === id)).filter(Boolean)
const ratio = s => (s.lengthMm/s.widthMm).toFixed(2)
const values = ({lengthMm, widthMm, note}) => ({lengthMm, widthMm, note})
const describe = s => s.lengthMm + ' × ' + s.widthMm + ' mm\n' + s.note
const element = (tag, cls='', content='') => {
  const el=document.createElement(tag)
  el.className=cls
  el.textContent=content
  return el
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  const use = document.createElementNS(svg.namespaceURI,'use')
  use.setAttribute('href','#i-'+name)
  svg.setAttribute('aria-hidden','true')
  svg.append(use)
  return svg
}

function write(name,data) {
  try {
    localStorage.setItem(name,JSON.stringify(data))
    $('problem').textContent=''
    return true
  } catch {
    $('problem').textContent='Could not save locally. Check browser storage and try again.'
    return false
  }
}

function download(data,filename) {
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'})
  const link=element('a')
  link.download=filename
  link.href=URL.createObjectURL(blob)
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
$('download').onclick=()=>download(catalog,'fieldbook.json')
$('tray-download').onclick=()=>download({specimens:trayRecords()},'fieldbook-tray.json')

function pickButton(btn,s,full=false) {
  const picked=picks.includes(s.id)
  const label=picked?'Remove from tray':'Add to tray'
  btn.classList.toggle('picked',picked)
  btn.setAttribute('aria-label',label+' · '+s.id)
  btn.title=label+' · '+s.id
  btn.replaceChildren(icon(picked ? (inTray() || full ? 'remove':'check') : 'plus'))
  if(full) btn.append(label)
  btn.onclick=()=>toggle(s)
}

function updateCount() {
  $('total').textContent=picks.length
  $('items').textContent=picks.length
  $('tray').querySelector('span').textContent=inTray()?'Catalog':small.matches?'Tray':'Teaching tray'
  search.placeholder=small.matches?'Search':'Search ID, taxon, locality or formation'
  $('tray-download').disabled=!picks.length
}

function toggle(s) {
  const i=picks.indexOf(s.id)
  const next=i<0?[...picks,s.id]:picks.filter(id=>id!==s.id)
  if(!write(trayKey,next)) return
  picks=next
  $('status').textContent=s.id+(i<0?' added to tray. ':' removed from tray. ')+picks.length+' selected.'
  updateCount()
  if(!inTray()) {
    pickButton($(s.id).querySelector('.toggle'),s)
    if(s===current()) pickButton($('pick'),s,true)
    return
  }
  const fromRecord=expanded
  if(selected.tray===s.id) selected.tray=picks[Math.min(i,picks.length-1)]
  expanded=false
  render()
  if(fromRecord) window.scrollTo(0,positions.tray)
  const nextRow=$('records').children[Math.min(i,picks.length-1)]
  const target=nextRow?.querySelector('.toggle') || $('return')
  target.focus()
}

function row(s) {
  const li=element('li')
  li.id=s.id
  const button=element('button','record')
  button.value=s.id
  const label=element('span','label')
  const img=element('img')
  img.src=plate(s.group,s.taxon)
  img.alt=''
  const id=element('span','id',s.id)
  const site=element('span','site',s.locality)
  const taxon=element('i','',s.taxon)
  const data=element('span','facts')
  data.append(taxon,id,site)
  label.append(img,data)
  const dimensions=element('span','numbers')
  const lengthValue=element('span','num',s.lengthMm)
  const widthValue=element('span','num',s.widthMm)
  lengthValue.append(element('span','unit',' × '))
  widthValue.append(element('span','unit',' mm'))
  dimensions.append(lengthValue,widthValue)
  if(inTray()) {
    const proportion=element('span','num ratio',ratio(s))
    proportion.prepend(element('span','unit','L/W '))
    dimensions.append(proportion)
  }
  button.append(label,dimensions)
  button.setAttribute('aria-description','Length and width in millimetres'+(inTray()?', then length divided by width.':'.'))
  button.onclick=()=>openRecord(s)
  const pick=element('button','toggle')
  pickButton(pick,s)
  li.append(button,pick)
  return li
}

function showEmpty(message,label,action) {
  const button=element('button','',label)
  button.id='return'
  button.onclick=action
  $('empty').replaceChildren(element('p','',message),button)
  $('empty').hidden=false
}

function render() {
  const term=search.value.trim().toLowerCase()
  const found=inTray()?trayRecords():catalog.specimens.filter(s=>
    (!group.value || group.value===s.group) &&
    [s.id,s.taxon,s.locality,s.formation].some(v=>v.toLowerCase().includes(term)))
  if(!found.includes(current())) selected[mode]=found[0]?.id
  if(!found.length) expanded=false
  $('count').textContent=inTray()?'':found.length+' of '+catalog.specimens.length
  $('records').replaceChildren(...found.map(row))
  $('empty').hidden=true
  if(!found.length) {
    if(inTray()) showEmpty('Your teaching tray is empty.','Choose specimens',switchMode)
    else showEmpty('No matching specimens','Clear filters',()=>{
      search.value=group.value=''
      render()
      search.focus()
    })
  }
  updateCount()
  detail()
}

function openRecord(s) {
  selected[mode]=s.id
  if(narrow.matches) {
    expanded=true
    positions[mode]=window.scrollY
  }
  detail()
  if(expanded) {
    window.scrollTo(0,0)
    $('identity').focus({preventScroll:true})
  }
}

function back() {
  expanded=false
  document.body.classList.remove('expanded')
  window.scrollTo(0,positions[mode])
  $(selected[mode])?.querySelector('.record').focus({preventScroll:true})
}
$('back').onclick=back
small.onchange=updateCount
narrow.onchange=()=>{if(expanded && !narrow.matches) back()}

function switchMode() {
  if(!expanded) positions[mode]=window.scrollY
  expanded=false
  mode=inTray()?'catalog':'tray'
  document.body.classList.toggle('tray-mode',inTray())
  $('tray-tools').hidden=!inTray()
  $('filters').hidden=inTray()

  $('tray').querySelector('use').setAttribute('href',inTray()?'#i-back':'#i-tray')
  $('tray-col').textContent=inTray()?'Remove':'Tray'
  $('back').querySelector('span').textContent=inTray()?'Tray':'Catalog'
  render()
  window.scrollTo(0,positions[mode])
  $('tray').focus({preventScroll:true})
}
$('tray').onclick=switchMode

function detail() {
  const s=current()
  document.body.classList.toggle('expanded',expanded)
  $('feedback').textContent=''
  $('detail').scrollTop=0
  $('detail').hidden=!s
  for(const btn of $('records').querySelectorAll('.record')) {
    if(btn.value===s?.id) btn.setAttribute('aria-current','true')
    else btn.removeAttribute('aria-current')
  }
  if(!s) return
  $('identifier').textContent=s.id
  $('identity').textContent=s.taxon
  $('kind').textContent=s.group
  for(const field of ['locality','formation','age','note']) $(field).textContent=s[field]
  $('length').textContent=s.lengthMm+' mm'
  $('width').textContent=s.widthMm+' mm'
  $('ratio').textContent=ratio(s)
  $('illustration').src=plate(s.group,s.taxon)
  const edits=catalog.history.filter(entry=>entry.id===s.id)
  $('no-history').hidden=edits.length>0
  $('history').replaceChildren(...edits.reverse().map(entry=>{
    const li=element('li')
    const date=element('time','',entry.editedAt)
    li.append(date,element('strong','','Before'),element('p','',describe(entry.before)),
      element('strong','','After'),element('p','',describe(entry.after)))
    return li
  }))
  pickButton($('pick'),s,true)
  const draft=drafts.get(s.id)
  editor.hidden=!draft
  $('reading').hidden=$('detail-actions').hidden=$('edit').hidden=!!draft
  if(draft) {
    length.value=draft.lengthMm
    width.value=draft.widthMm
    note.value=draft.note
    clearErrors()
  }
}
function clearErrors() {
  $('error').textContent=''
  for(const input of [length,width]) {
    input.removeAttribute('aria-invalid')
    input.removeAttribute('aria-describedby')
  }
}
$('edit').onclick=()=>{
  drafts.set(current().id,values(current()))
  detail()
  length.focus()
  length.select()
}
editor.oninput=()=>{
  drafts.set(current().id,{lengthMm:length.value,widthMm:width.value,note:note.value})
  clearErrors()
}
$('cancel').onclick=()=>{
  drafts.delete(current().id)
  detail()
  $('edit').focus()
}
editor.onsubmit=event=>{
  event.preventDefault()
  const invalid=[length,width].filter(input=>!(input.valueAsNumber>0))
  if(invalid.length) {
    for(const input of invalid) {
      input.setAttribute('aria-invalid','true')
      input.setAttribute('aria-describedby','error')
    }
    $('error').textContent='Enter '+(invalid.length>1?'a length and width':invalid[0]===length?'a length':'a width')+' greater than 0 mm.'
    invalid[0].focus()
    return
  }
  const s=current(), before=values(s)
  const after={lengthMm:length.valueAsNumber,widthMm:width.valueAsNumber,note:note.value}
  if(Object.keys(before).some(k=>before[k]!==after[k])) {
    const next={...catalog,
      specimens:catalog.specimens.map(item=>item===s?{...s,...after}:item),
      history:[...catalog.history,{id:s.id,editedAt:new Date().toISOString(),before,after}]}
    if(!write(key,next)) return
    catalog=next
    $(s.id).replaceWith(row(current()))
  }
  drafts.delete(s.id)
  detail()
  $('feedback').textContent='Saved'
  $('edit').focus()
  if(narrow.matches) window.scrollTo(0,0)
}

search.oninput=group.onchange=()=>{
  if(narrow.matches) window.scrollTo(0,0)
  render()
}
window.addEventListener('storage',event=>{
  if(!catalog || !event.newValue) return
  if(event.key===key) catalog=JSON.parse(event.newValue)
  else if(event.key===trayKey) picks=JSON.parse(event.newValue)
  else return
  render()
})

async function start() {
  const controls=[search,group,$('tray'),$('download')]
  controls.forEach(el=>el.disabled=true)
  try {
    const saved=localStorage.getItem(key)
    catalog=saved?JSON.parse(saved):await (await fetch('specimens.json')).json()
    picks=JSON.parse(localStorage.getItem(trayKey) || '[]').filter(id=>catalog.specimens.some(s=>s.id===id))
    for(const name of new Set(catalog.specimens.map(s=>s.group))) group.add(new Option(name,name))
    controls.forEach(el=>el.disabled=false)
    render()
  } catch {
    showEmpty('Could not load the catalog.','Try again',start)
  }
}
$('seal').src=plate('Ammonite')
start()
