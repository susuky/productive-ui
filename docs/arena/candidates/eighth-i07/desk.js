const strokes = {
  folder:'M2 19V5a1 1 0 0 1 1-1h6l3 3h8a1 1 0 0 1 1 1v3M2 19l3-8h17l-3 9H2z',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
  table:'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',
  list:'M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13',
  search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 6 5 5',
  close:'m6 6 12 12M18 6 6 18',
  undo:'M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2',
  redo:'M15 4l6 6-6 6m6-6H10a7 7 0 0 0-7 7v2',
  play:'M6 4v16l14-8z',
  up:'M5 14 12 7l7 7',down:'M5 10l7 7 7-7',
  edit:'m4 15 12-12 5 5L9 20l-6 1Zm9-9 5 5',
  check:'m4 12 5 5 11-11',
  note:'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h4',
  back:'m10 5-7 7 7 7M4 12h17',
  LX:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Zm-5-8V2m0 20v-2M4 12H2m20 0h-2M6 6 5 5m14 14-1-1M6 18l-1 1M19 5l-1 1',
  SND:'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
  FLY:'m4 8 8-6 8 6M4 15l8 6 8-6M12 2v19'
}
function ico(key){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${key==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[key]||strokes.list}"/></svg>`
}
// A Fresnel, a speaker or a suspended batten, in the cue's ink.
function fixture(dept){
  const drawing={
    LX:`<path d="M109 72 44 128H0V50l92-11" fill="url(#beam)" stroke="none"/>
    <path d="M137 0v12m-8 0h16m-41 31 2-22q0-5 6-5h53q6 0 6 6v25" />
    <g transform="rotate(-24 135 48)">
      <path d="M102 28h61l9 7v27l-9 6h-61Z" fill="#161c22"/>
      <path d="M93 23h13v50H93zm0 2L63 10l4 19 26 8zm0 47L63 85l4-18 26-7zm20-44v40m40-40v40m6-40v40m7-35v30" />
      <path d="M98 26v44" stroke-width="4"/><circle cx="134" cy="48" r="8"/><circle cx="134" cy="48" r="3"/>
    </g><path d="M134 16v23m-3-23v23" />`,
    SND:`<g transform="rotate(-9 132 64)">
      <path d="M95 17h66l16 10v79l-16 7H95Zm66 0v96m0-87 16 7m-16 72 16-7" />
      <circle cx="128" cy="76" r="26"/><circle cx="128" cy="76" r="22"/><circle cx="128" cy="76" r="9"/><circle cx="128" cy="34" r="11"/><circle cx="128" cy="34" r="5"/>
    </g><path d="M76 37q-18 26 6 52M63 27q-26 36 7 73M48 20q-32 45 9 91" />`,
    FLY:`<path d="M60 103h127v8H60zM70 105V36a15 15 0 0 1 30 0v32m38 36V36a15 15 0 0 1 30 0v32m-83-48V0m68 20V0M94 65h12v26H94zm68 0h12v26h-12zM66 112v16m61-16v16m51-16v16" />
    <circle cx="85" cy="36" r="10"/><circle cx="153" cy="36" r="10"/><path d="m113 55 6-6 6 6m-6-6v38m-6-6 6 6 6-6"/>`
  }
  return `<svg class="fixture" aria-hidden="true" viewBox="0 0 196 128" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"><defs><linearGradient id="beam"><stop stop-color="currentColor" stop-opacity="0"/><stop offset="1" stop-color="currentColor" stop-opacity=".45"/></linearGradient></defs>${drawing[dept]||''}</svg>`
}
const $=id=>document.getElementById(id)
const escapeText=value=>String(value).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const key='cue-desk:'+new URL('.',location.href).pathname
const mobile=matchMedia('(max-width: 970px)')
const pair=c=>`${c.department} ${c.number}`
const name=c=>c.scene==='Bows'?c.scene:`Scene ${c.scene}`
const num=index=>String(index+1).padStart(2,'0')
const byId=id=>show.cues.find(c=>c.id===id)
const indexOf=id=>show.cues.findIndex(c=>c.id===id)
const called=c=>show.calledCueIds.includes(c.id)
const active=c=>show.nextCueId===c.id
const values=['trigger','action','note']
const columns=['id','scene','department','number',...values]
const draft=id=>show.drafts?.[id]
const ink=c=>['LX','SND','FLY'].includes(c.department)?c.department:''
const print=c=>`<strong class="cue ${ink(c)}">${ico(c.department)}${escapeText(pair(c))}</strong>`
const sr=msg=>{$('live').textContent=msg}
const label=c=>escapeText(pair(c))
let show,editing,origin,pending,saveError=false
for(const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin',ico(el.dataset.icon))
for(const el of document.querySelectorAll('#tools button')) $('fileMenu').append(el.cloneNode(true))

function verify(data){
  const invalid=()=>{throw Error('Choose a cue desk JSON file with a title, complete cue sheet and valid cue IDs.')}
  if(!data?.show?.title||!Array.isArray(data.cues)||!data.cues.length||!Array.isArray(data.calledCueIds)||!Array.isArray(data.history))invalid()
  const ids=new Set()
  for(const c of data.cues){
    if(!c||columns.some(k=>typeof c[k]!=='string')||!c.id||ids.has(c.id))invalid()
    ids.add(c.id)
  }
  if(data.nextCueId!==null&&!ids.has(data.nextCueId)||data.calledCueIds.some(id=>!ids.has(id)))invalid()
  if(!Array.isArray(data.redo??[])||[...data.history,...(data.redo||[])].some(a=>!ids.has(a?.id)||!['go','select','edit'].includes(a.type)||a.type==='edit'&&(!a.before||!a.after)))invalid()
  return data
}
function warn(message,retry=false){
  $('warning').hidden=false
  $('warning').firstElementChild.textContent=message
  $('retry').hidden=!retry
  $('dismiss').hidden=retry
}
function persist(){
  try{
    localStorage.setItem(key,JSON.stringify(show))
    $('saved').innerHTML=ico('check')+'Saved locally'
    if(saveError)$('warning').hidden=true
    saveError=false
  }catch{
    saveError=true
    $('saved').textContent='Unsaved'
    warn('Local save failed. Download JSON to keep your work.',true)
  }
}
function describe(a){
  if(!a)return ''
  const action=a.type==='go'?'Call':a.type==='select'?'Set next':a.before.position!==undefined&&a.before.position!==a.after.position?'Move':'Edit'
  return `${action} ${pair(byId(a.id))}`
}
// Commands carry only the changed values. Calling position never follows a row number.
function apply(a,reverse=false){
  if(a.type==='go'){
    if(!a.wasCalled){
      if(reverse)show.calledCueIds=show.calledCueIds.filter(id=>id!==a.id)
      else show.calledCueIds.push(a.id)
    }
    show.nextCueId=reverse?a.id:a.next
  }else if(a.type==='select'){
    show.nextCueId=reverse?a.previous:a.id
  }else{
    const {position,...text}=reverse?a.before:a.after
    const cue=byId(a.id)
    for(const k of values)if(Object.hasOwn(text,k))cue[k]=text[k]
    if(position!==undefined){
      show.cues.splice(indexOf(a.id),1)
      show.cues.splice(position,0,cue)
    }
  }
}
function commit(a){
  apply(a)
  show.history.push(a)
  show.redo=[]
  persist()
  paint(a)
}
function step(reverse){
  const from=reverse?show.history:show.redo
  const a=from?.pop()
  if(!a)return
  apply(a,reverse)
  const into=reverse?(show.redo??=[]):show.history
  into.push(a)
  persist()
  paint(a)
  sr(`${reverse?'Undo':'Redo'} ${describe(a)}. ${nextMessage()}`)
  const button=reverse?$('undo'):$('redo')
  if(button.hidden||button.disabled)(reverse?$('redo'):$('undo')).focus({preventScroll:true})
}
function nextMessage(){
  const c=byId(show.nextCueId)
  return c?`Next ${pair(c)}. ${c.trigger}. ${c.action}`:'End of cue sheet.'
}
function go(){
  const id=show.nextCueId
  if(!id)return
  const c=byId(id)
  commit({type:'go',id,next:show.cues[indexOf(id)+1]?.id??null,wasCalled:called(c)})
  sr(`Called ${pair(c)}. ${nextMessage()}`)
  if(!show.nextCueId)$('undo').focus({preventScroll:true})
}
function choose(id){
  if(id!==show.nextCueId)commit({type:'select',id,previous:show.nextCueId})
  switchView(false)
  sr(nextMessage())
}
function switchView(sheet){
  document.body.classList.toggle('show-list',sheet)
  $('view').innerHTML=(sheet?ico('back'):ico('list'))+'<span>'+(sheet?'Call desk':'Cue sheet')+'</span>'
  $('view').setAttribute('aria-label',sheet?'Call desk':'Cue sheet')
  if(sheet){
    showInList(show.nextCueId)
    $('view').focus({preventScroll:true})
  }else{
    $('reading').scrollTop=0
    ;(show.nextCueId?$('go'):$('view')).focus({preventScroll:true})
  }
}

function standby(){
  const c=byId(show.nextCueId), n=show.cues.length, index=c?indexOf(c.id):n
  $('go').disabled=!c
  $('go').title=c?`Call ${pair(c)} (G)`:'End of sheet'
  $('return').innerHTML=ico('back')+(c?label(c):'Call desk')
  const a=show.history.at(-1), b=show.redo?.at(-1)
  $('undo').disabled=!a
  $('undo').title=a?`Undo ${describe(a)} (Ctrl+Z)`:'Nothing to undo'
  $('undo').querySelector('small').textContent=describe(a)
  $('redo').hidden=!b
  $('redo').title=b?`Redo ${describe(b)}`:''
  $('redo').setAttribute('aria-label',$('redo').title||'Redo')
  $('standby').className=c?ink(c):''
  $('standby').innerHTML=c?`
    <div class="now">
      <div class="context"><span class="next">${ico('play')}Next</span><span>${escapeText(name(c))}</span><span>${num(index)} / ${n}</span></div>
      <button data-edit="${escapeText(c.id)}" aria-label="Edit ${label(c)}" title="Edit or move ${label(c)}">${ico('edit')}${draft(c.id)?'Draft':'Edit'}</button>
    </div>
    <div class="identity"><h2>${label(c)}</h2>${fixture(c.department)}</div>
    ${called(c)?`<div class="again">${ico('check')}Called earlier</div>`:''}
    <dl><dt>Trigger</dt><dd>${escapeText(c.trigger)||'—'}</dd><dt>Action</dt><dd>${escapeText(c.action)||'—'}</dd></dl>
    ${c.note?`<div class="memo">${ico('note')}<span>${escapeText(c.note)}</span></div>`:''}`
    :`<div class="finished">${ico('check')}<h2>End of sheet</h2>
    <p>${show.calledCueIds.length} of ${n} cues called</p>
    <button data-browse>${ico('list')}Choose next cue</button></div>`
  $('following').innerHTML=!c?'':index===n-1?'<h3>Last cue</h3>':
    `<h3>Following</h3>`+show.cues.slice(index+1,index+3).map(item=>
    `<button class="preview" data-edit="${escapeText(item.id)}" title="Edit or move ${label(item)}">
       ${print(item)}<span><b>${escapeText(item.trigger)}</b><span>${escapeText(item.action)}</span></span>${ico('edit')}
     </button>`).join('')
}
function list(){
  const query=$('find').value.trim().toLowerCase(), dept=$('department').value
  $('clear').hidden=!$('find').value
  let count=0
  $('rows').innerHTML=show.cues.map((c,i)=>{
    if(dept&&dept!==c.department)return ''
    const haystack=[pair(c),name(c),c.id,...values.map(k=>c[k])].join(' ').toLowerCase()
    if(!haystack.includes(query))return ''
    count++
    const id=escapeText(c.id)
    return `<li class="columns${active(c)?' current':''}" data-id="${id}"${active(c)?' aria-current="step"':''}>
      <span class="order">${num(i)}${called(c)?`<span aria-label="Called" role="img" title="Called">${ico('check')}</span>`:''}</span>
      <span class="which">${print(c)}<small>${escapeText(name(c))}</small></span>
      <span class="trigger">${escapeText(c.trigger)||'—'}</span>
      <span class="action">${escapeText(c.action)||'—'}${c.note?`<small>${escapeText(c.note)}</small>`:''}</span>
      <div class="rowtools">
        ${active(c)?`<span class="next">${ico('play')}Next</span>`:`<button class="set" data-next="${id}" aria-label="Set next ${label(c)}">Set next</button>`}
        <button class="pencil" data-edit="${id}" title="Edit or move ${label(c)}" aria-label="Edit ${label(c)}">${ico('edit')}${draft(c.id)?'<span class="draft">Draft</span>':''}</button>
      </div>
    </li>`
  }).join('')
  $('rows').hidden=!count
  $('empty').hidden=!!count
  $('count').textContent=dept||query?`${count} of ${show.cues.length}`:`${show.calledCueIds.length} / ${show.cues.length} called`
}
function row(id){return [...$('rows').children].find(el=>el.dataset.id===id)}
function showInList(id){
  const item=row(id), parent=$('rows')
  if(!parent.clientHeight||!item)return
  const y=item.getBoundingClientRect().y-parent.getBoundingClientRect().y
  if(y<0||y+item.offsetHeight+(mobile.matches?0:75)>parent.clientHeight)parent.scrollTop+=y-Math.min(92,parent.clientHeight*.23)
}
function paint(a){
  const y=$('reading').scrollTop, listTop=$('rows').scrollTop
  standby()
  list()
  if(a?.type==='edit'){
    $('reading').scrollTop=y
    $('rows').scrollTop=listTop
    showInList(a.id)
  }else{
    $('reading').scrollTop=0
    showInList(show.nextCueId??show.cues.at(-1).id)
  }
}
function load(data){
  show=data
  $('title').textContent=show.show.title
  document.title=show.show.title+' · Cue desk'
  $('revision').textContent=show.show.revision
  $('find').value=''
  $('department').replaceChildren(new Option('All depts',''),...[...new Set(show.cues.map(c=>c.department))].map(key=>new Option(key,key)))
  $('position').replaceChildren(...show.cues.map((_,i)=>new Option(`${i+1} of ${show.cues.length}`,i)))
  $('rows').scrollTop=0
  paint()
}
function edit(button){
  origin=button.closest('#rows')?'list':button.closest('#standby')?'standby':'following'
  editing=button.dataset.edit
  const c=byId(editing), data=draft(editing)
  $('editTitle').innerHTML=print(c)
  $('identity').textContent=`${name(c)}  ·  ${c.id}`
  for(const k of values)$(k).value=data?.[k]??c[k]
  $('position').value=data?.position??indexOf(editing)
  neighbors()
  $('editor').showModal()
  document.querySelector('.editFields').scrollTop=0
  if(!mobile.matches)$('trigger').focus()
}
function neighbors(){
  const around=show.cues.filter(c=>c.id!==editing)
  const i=Number($('position').value)
  $('up').disabled=i===0
  $('down').disabled=i===around.length
  $('beside').textContent=[i?`After ${pair(around[i-1])}`:'',i<around.length?`Before ${pair(around[i])}`:''].filter(Boolean).join(' · ')
}
function changes(){
  const c=byId(editing)
  const before={},after={}
  for(const k of values){
    if(c[k]===$(k).value)continue
    before[k]=c[k]
    after[k]=$(k).value
  }
  if(+ $('position').value!==indexOf(editing)){
    before.position=indexOf(editing)
    after.position=Number($('position').value)
  }
  return {type:'edit',id:editing,before,after}
}
function storeDraft(){
  const a=changes()
  if(Object.keys(a.after).length)(show.drafts??={})[editing]=a.after
  else delete show.drafts?.[editing]
  persist()
}
function finish(action){
  const a=changes()
  $('editor').close()
  if(action!=='keep')delete show.drafts?.[editing]
  if(action==='save'&&Object.keys(a.after).length){
    commit(a)
    sr(`${describe(a)} saved. ${nextMessage()}`)
  }else{
    persist()
    const top=$('rows').scrollTop
    standby()
    list()
    $('rows').scrollTop=top
  }
  const target=origin==='list'?row(editing)?.querySelector('[data-edit]'):
    [...$(origin).querySelectorAll('[data-edit]')].find(el=>el.dataset.edit===editing)
  if(target)target.focus()
  else if(origin==='list')$('find').focus()
  else $('go').focus()
}
$('edit').onsubmit=e=>{e.preventDefault();finish('save')}
$('edit').oninput=storeDraft
$('position').onchange=neighbors
$('up').onclick=$('down').onclick=e=>{
  $('position').selectedIndex+=e.currentTarget===$('up')?-1:1
  neighbors()
  if(e.currentTarget.disabled)$('position').focus()
  storeDraft()
}
$('editor').oncancel=e=>{e.preventDefault();finish('keep')}
$('close').onclick=()=>finish('keep')
$('cancel').onclick=()=>finish('cancel')
$('go').onclick=go
$('undo').onclick=()=>step(true)
$('redo').onclick=()=>step(false)
$('view').onclick=()=>switchView(!document.body.classList.contains('show-list'))
$('return').onclick=()=>switchView(false)
function filter(){
  list()
  $('rows').scrollTop=0
  if(!$('find').value&&!$('department').value)showInList(show.nextCueId)
}
$('find').oninput=$('department').onchange=filter
$('clear').onclick=$('reset').onclick=e=>{
  if(e.currentTarget===$('reset'))$('department').value=''
  $('find').value=''
  filter()
  $('find').focus()
}
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.keyCode===229||e.altKey||e.defaultPrevented||document.querySelector('dialog[open]')||
     e.target.matches('input, textarea, select, [contenteditable]'))return
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault()
    if(!e.repeat)step(!e.shiftKey)
    return
  }
  if(e.shiftKey||e.ctrlKey||e.metaKey||!$('go').offsetWidth)return
  if(e.key.toLowerCase()==='g'||e.key===' '&&(e.target===$('go')||e.target===document.body)){
    e.preventDefault()
    if(!e.repeat)go()
  }
})
function download(ext){
  const csv=ext==='csv'
  const line=arr=>arr.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')
  const body=csv?[line(columns),...show.cues.map(c=>line(columns.map(k=>c[k])))].join('\r\n')+'\r\n':JSON.stringify(show,null,2)
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([body],{type:csv?'text/csv;charset=utf-8':'application/json'}))
  link.download=show.show.title+' - '+show.show.revision+'.'+ext
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
$('files').onclick=()=>{
  $('fileInfo').textContent=`${show.show.revision} · ${show.calledCueIds.length} / ${show.cues.length} called · ${$('saved').textContent}`
  $('fileMenu').showModal()
}
$('closeFiles').onclick=()=>$('fileMenu').close()
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  const {edit:id,next,command,browse}=button.dataset
  if(id)edit(button)
  if(next)choose(next)
  if(browse!==undefined){
    if(mobile.matches)switchView(true)
    else $('find').focus()
  }
  if(!command)return
  $('fileMenu').close()
  if(command==='open')$('upload').click()
  else download(command)
})
function adopt(){
  $('warning').hidden=true
  load(pending)
  persist()
  switchView(false)
  sr('Show opened. '+nextMessage())
}
$('upload').onchange=async()=>{
  const file=$('upload').files[0]
  if(!file)return
  $('upload').value=''
  try{pending=verify(JSON.parse(await file.text()))}
  catch{
    warn('Could not open this file. Choose a valid show JSON with unique cue IDs.')
    return
  }
  if(show.history.length||show.redo?.length||Object.keys(show.drafts||{}).length||show.calledCueIds.length){
    $('fromFile').textContent=`Open ${file.name} (${pending.cues.length} cues) in place of ${show.show.title}? Download the current JSON first to keep both copies.`
    $('replace').returnValue=''
    $('replace').showModal()
  }else adopt()
}
$('replace').querySelector('form').onsubmit=e=>{
  e.preventDefault()
  $('replace').close()
  if(e.submitter?.value==='open')adopt()
}
$('retry').onclick=persist
$('dismiss').onclick=()=>$('warning').hidden=true
async function start(){
  let saved
  try{saved=localStorage.getItem(key)}catch{}
  if(saved){
    try{
      load(verify(JSON.parse(saved)))
      $('saved').innerHTML=ico('check')+'Saved locally'
      return
    }catch{
      warn('Could not restore local work. Open a show JSON to continue from a file.')
    }
  }
  const response=await fetch('./show.json')
  load(verify(await response.json()))
  if(!saved)persist()
}
start().catch(()=>warn('Could not load the cue sheet. Reload the page or open a show JSON.'))

