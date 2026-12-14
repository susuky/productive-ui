'use strict'
const $ = id => document.getElementById(id)
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths = {
  LX:'<circle cx="12" cy="12" r="5.2"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.22 4.22l2.12 2.12m11.32 11.32 2.12 2.12m0-15.56-2.12 2.12M6.34 17.66l-2.12 2.12"/>',
  SND:'<path stroke-width="2.6" d="M2 10v4m5-9v14m5-17v20m5-15v10m5-7v4"/>',
  FLY:'<path d="M3 4h18M3 20h18M12 8v8m-4-4 4-4 4 4"/>',
  play:'<path fill="currentColor" d="M6 3v18l15-9z"/>',
  edit:'<path d="m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4"/>',
  note:'<path d="M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8m-8 4h4"/>',
  folder:'<path d="M2 19V5h7l2 3h10v3M2 19l3-8h17l-3 8z"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/>',
  sheet:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M10 9v11"/>',
  list:'<path d="M3 5h1m-1 7h1m-1 7h1M9 5h12M9 12h12M9 19h12"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  saved:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  undo:'<path d="M3 10h11a6 6 0 0 1 0 12h-4M9 4l-6 6 6 6" transform="translate(0 -1)"/>',
  redo:'<path d="M21 10H10a6 6 0 0 0 0 12h4m1-18 6 6-6 6" transform="translate(0 -1)"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>'
}
const icon = key => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[key]||paths.note)+'</svg>'
document.querySelectorAll('i[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon))
const storageKey='cue-desk:'+new URL('.',location.href).pathname
const phone=matchMedia('(max-width: 879px)')
const fields=['trigger','action','note']
const label=c=>c.department+' '+c.number
const scene=c=>c.scene==='Bows'?'Bows':'Scene '+c.scene
const padded=n=>String(n).padStart(2,'0')
const cueMark=c=>'<span class="cue '+esc(c.department)+'">'+icon(c.department)+'<span>'+esc(label(c))+'</span></span>'
let data, department='', editing=null, origin, view='desk', draft=null
const lookup=id=>data.cues.find(c=>c.id===id)
const indexOf=id=>data.cues.findIndex(c=>c.id===id)
const isCalled=c=>data.calledCueIds.includes(c.id)

function save(){
  const workspace={data,view,department,search:$('search').value,draft}
  try{
    localStorage.setItem(storageKey,JSON.stringify(workspace))
    if($('saved').textContent!=='Saved locally')$('saved').innerHTML=icon('saved')+'Saved locally'
    if(!$('saveIssue').hidden)$('saveIssue').hidden=true
  }catch{
    $('saved').textContent='Unsaved'
    $('saveIssue').hidden=false
  }
}
$('retry').onclick=save

// Calls and jumps store the exact playhead before and after. A repeat call
// advances normally but doesn't take ownership of an existing checkmark.
function apply(change,forward){
  const {id,type,from,to}=change
  if(type==='edit'){
    const cue=lookup(id)
    Object.assign(cue,forward?change.after:change.before)
    if(from!==to){
      data.cues.splice(indexOf(id),1)
      data.cues.splice(forward?to:from,0,cue)
    }
    return
  }
  if(type==='go'&&change.added){
    if(forward)data.calledCueIds.push(id)
    else data.calledCueIds=data.calledCueIds.filter(value=>value!==id)
  }
  data.nextCueId=forward?to:from
}
function describe(ch){
  const what=ch.type==='go'?'call':ch.type==='jump'?'set next':ch.from!==ch.to?'move':'edit'
  return what+' '+label(lookup(ch.id))
}
function commit(change){
  apply(change,true)
  data.history.push(change)
  data.redoHistory=[]
  save()
  draw(change.type==='edit'?change.id:data.nextCueId)
}
function step(redo){
  const undoStack=data.history,redoStack=data.redoHistory
  const change=(redo?redoStack:undoStack).pop()
  if(!change)return
  apply(change,redo)
  const destination=redo?undoStack:redoStack
  destination.push(change)
  save()
  draw(change.type==='edit'?change.id:data.nextCueId)
  $('announce').textContent=(redo?'Redid ':'Undid ')+describe(change)+'. '+nextText()
  const mobileSheet=phone.matches&&view==='sheet'
  const button=$(mobileSheet?(redo?'sheetRedo':'sheetUndo'):(redo?'redo':'undo'))
  if(button.disabled||document.activeElement===document.body){
    const other=$(mobileSheet?(redo?'sheetUndo':'sheetRedo'):(redo?'undo':'redo'))
    focusNode(mobileSheet?other:$('go').disabled?other:$('go'))
  }
}
function go(){
  if(!data?.nextCueId)return
  const id=data.nextCueId
  commit({type:'go',id,from:id,to:data.cues[indexOf(id)+1]?.id??null,added:!data.calledCueIds.includes(id)})
  $('announce').textContent=label(lookup(id))+' called. '+nextText()
  focusNode($('go').disabled?$('undo'):$('go'))
}
function jump(id){
  view='desk'
  if(data.nextCueId!==id)commit({type:'jump',id,from:data.nextCueId,to:id})
  else {save();draw(id)}
  $('announce').textContent=nextText()
  focusNode($('go'))
}
function nextText(){return data.nextCueId?'Next cue '+label(lookup(data.nextCueId)):'End of sheet'}
function focusNode(node){node?.focus({preventScroll:true})}

function drawCall(){
  const {cues,nextCueId,calledCueIds,history,redoHistory}=data
  const ix=indexOf(nextCueId),c=cues[ix]
  $('go').disabled=!c
  $('called').textContent=calledCueIds.length+' of '+cues.length+' called'
  for(const [id,stack,verb] of [['undo',history,'Undo'],['redo',redoHistory,'Redo'],['sheetUndo',history,'Undo'],['sheetRedo',redoHistory,'Redo']]){
    $(id).disabled=!stack.length
    $(id).title=verb+(stack.length?' '+describe(stack.at(-1)):'')
    $(id).setAttribute('aria-label',$(id).title)
  }
  if(!c){
    $('current').innerHTML='<div class="end"><div class="eyebrow">'+icon('check')+' End of sheet</div><h2>'+calledCueIds.length+' of '+cues.length+' called</h2><p>Set a cue as next to rehearse it again.</p><button class="soft" id="choose">Choose a cue</button></div>'
    $('choose').onclick=()=>switchView('sheet')
    $('following').innerHTML=''
    return
  }
  const tape=cues.map((x,i)=>'<i class="'+(i===ix?'here ':isCalled(x)?'done ':'')+(i&&x.scene!==cues[i-1].scene?'break':'')+'"></i>').join('')
  $('current').innerHTML=`
    <div class="statusLine">
      <h2 class="eyebrow">${icon('play')} Next cue</h2>
      <span>${esc(scene(c))}</span>
      <span class="counter">${padded(ix+1)} / ${cues.length}</span>
    </div>
    <div class="tape" aria-hidden="true">${tape}</div>
    <div class="identity">${cueMark(c)}<button id="editNext" class="plain" title="Edit and move cue" aria-label="Edit ${esc(label(c))}">${icon('edit')}Edit</button></div>
    <div class="callText">
      <div class="trigger">${esc(c.trigger)}</div>
      <div class="action">${icon('arrow')}<span>${esc(c.action)}</span></div>
      ${c.note?'<div class="note">'+icon('note')+'<span>'+esc(c.note)+'</span></div>':''}
    </div>`
  $('editNext').onclick=()=>edit(c.id,{place:'current'})
  const following=cues.slice(ix+1,ix+3)
  $('following').innerHTML='<h3>'+(following.length?'Following':'Final cue')+'</h3>'+following.map(x=>`
    <button class="followingRow" data-edit="${esc(x.id)}" title="Edit and move cue">
      ${cueMark(x)}<span class="upText">${x.scene!==c.scene?'<small>'+esc(scene(x))+'</small>':''}<strong>${esc(x.trigger)}</strong><span>${esc(x.action)}</span></span>${icon('edit')}
    </button>`).join('')
}
function matches(c,words){
  if(department&&c.department!==department)return false
  const query=words.join(' ')
  if(/^(lx|snd|fly)\s*\d+(\.\d+)?$/.test(query))
    return label(c).toLowerCase().replace(' ','')===query.replace(' ','')
  if(/^\d+(\.\d+)?$/.test(query))return c.number.startsWith(query)
  const all=[c.id,scene(c),label(c),c.trigger,c.action,c.note].join(' ').toLowerCase()
  return words.every(q=>all.includes(q))
}
function drawRows(reveal){
  const words=$('search').value.toLowerCase().trim().split(/\s+/)
  const cues=data.cues.filter(c=>matches(c,words))
  $('matchCount').textContent=cues.length===data.cues.length?cues.length+' cues':cues.length+' of '+data.cues.length
  document.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.filter===department))
  const rows=$('rows')
  rows.innerHTML=cues.length?cues.map((c,i)=>{
    const next=c.id===data.nextCueId,called=isCalled(c)
    const title=esc(label(c)+' · '+c.id)
    const group=c.scene!==cues[i-1]?.scene
    return `${group?'<h3 class="scene">'+esc(scene(c))+'</h3>':''}
    <div class="cols row${next?' next':''}${called?' called':''}" data-id="${esc(c.id)}"${next?' aria-current="step"':''}>
      <span class="num">${padded(indexOf(c.id)+1)}</span>
      <div class="name">${cueMark(c)}${called?'<small>'+icon('check')+'Called</small>':''}</div>
      <span class="what">${esc(c.trigger)}</span>
      <span class="result">${esc(c.action)}</span>
      <div class="rowActions">
        <button class="setNext" data-jump="${esc(c.id)}" aria-label="${next?'Next cue ':'Set next '}${title}">${next?icon('play')+' Next':'Set next'}</button>
        <button class="plain pencil" data-edit="${esc(c.id)}" title="Edit and move ${title}" aria-label="Edit and move ${title}">${icon('edit')}</button>
      </div>
    </div>`
  }).join(''):'<div class="noResults"><h3>No matching cues</h3><button id="clear" class="soft">Clear filters</button></div>'
  if($('clear'))$('clear').onclick=clearSearch
  if(reveal)revealRow(reveal)
}
const rowById=id=>Array.from($('rows').querySelectorAll('.row')).find(el=>el.dataset.id===id)
function revealRow(id){
  const el=rowById(id)
  if(!el)return
  const box=el.getBoundingClientRect(),rows=$('rows'),frame=rows.getBoundingClientRect()
  if(box.top<frame.top||box.bottom>frame.bottom)rows.scrollTop+=box.top-frame.top-Math.max(0,(frame.height-box.height)*0.32)
}
function renderView(){
  const sheet=phone.matches&&view==='sheet'
  document.body.classList.toggle('inSheet',sheet)
  $('switchView').innerHTML=sheet?icon('play')+'Call':icon('list')+'Sheet'
  $('switchView').setAttribute('aria-label',sheet?'Call cues':'Cue sheet')
  $('back').innerHTML=icon('play')+esc(nextText())
}
function draw(id){
  document.title=data.show.title+' · Cue desk'
  $('showTitle').textContent=data.show.title
  $('revision').textContent=data.show.revision
  renderView()
  drawCall()
  drawRows(id)
  $('run').scrollTop=0
}
function switchView(name){
  view=name;renderView();save()
  if(name==='sheet'){
    revealRow(data.nextCueId)
    focusNode(phone.matches?$('rows'):$('search'))
  }else focusNode($('go').disabled?$('undo'):$('go'))
}
function clearSearch(){
  $('search').value='';department=''
  drawRows(data.nextCueId);save();focusNode($('search'))
}
function filter(){
  drawRows();$('rows').scrollTop=0;save()
}
$('search').oninput=filter
$('departments').onclick=e=>{
  const button=e.target.closest('[data-filter]')
  if(button){department=button.dataset.filter;filter()}
}
$('switchView').onclick=()=>switchView(view==='sheet'?'desk':'sheet')
$('back').onclick=()=>switchView('desk')
phone.onchange=()=>{renderView();revealRow(data.nextCueId)}
$('go').onclick=go
$('undo').onclick=$('sheetUndo').onclick=()=>step(false)
$('redo').onclick=$('sheetRedo').onclick=()=>step(true)
$('rows').onclick=e=>{
  const row=e.target.closest('.row')
  if(!row)return
  if(e.target.closest('[data-jump]'))jump(row.dataset.id)
  else if(e.target.closest('button')||!window.getSelection().toString())edit(row.dataset.id,{place:'sheet'})
}
$('following').onclick=e=>{
  const button=e.target.closest('[data-edit]')
  if(button)edit(button.dataset.edit,{place:'following'})
}

function readEdit(){
  return {values:Object.fromEntries(fields.map(k=>[k,$(k).value])),to:Number($('position').value)}
}
function positionView(){
  const order=data.cues.filter(c=>c.id!==editing)
  const i=Number($('position').value)
  $('moveUp').disabled=i===0
  $('moveDown').disabled=i===order.length
  $('neighbors').textContent=[order[i-1]?'After '+label(order[i-1]):'First cue',order[i]?'Before '+label(order[i]):'Last cue'].join('  ·  ')
}
function keepDraft(){
  const active=document.activeElement
  const caret=fields.includes(active.id)?{key:active.id,start:active.selectionStart,end:active.selectionEnd}:null
  draft={id:editing,origin,...readEdit(),caret}
  save()
}
function edit(id,source,resume){
  editing=id;origin=source
  const c=lookup(id)
  $('editTitle').innerHTML='Edit '+cueMark(c)
  $('detail').textContent=scene(c)+'  ·  '+c.id+(isCalled(c)?'  ·  Called':'')+(data.nextCueId===id?'  ·  Next':'')
  fields.forEach(k=>$(k).value=resume?.values[k]??c[k])
  $('position').innerHTML=data.cues.map((x,i)=>'<option value="'+i+'">'+(i+1)+' of '+data.cues.length+'</option>').join('')
  $('position').value=resume?.to??indexOf(id)
  positionView()
  $('editor').showModal()
  document.querySelector('.fields').scrollTop=0
  if(resume?.caret){
    const {key,start,end}=resume.caret
    $(key).focus();$(key).setSelectionRange(start,end)
  }
}
$('editForm').oninput=keepDraft
$('position').onchange=positionView
for(const dir of [-1,1]){
  const button=$(dir===-1?'moveUp':'moveDown')
  button.onclick=()=>{
    $('position').selectedIndex+=dir
    positionView();keepDraft()
    if(button.disabled)focusNode($('position'))
  }
}
function finishEdit(accept){
  const id=editing,c=lookup(id)
  const {values,to}=readEdit(),from=indexOf(id)
  const before={},after={}
  for(const k of fields){
    if(c[k]!==values[k]){
      before[k]=c[k]
      after[k]=values[k]
    }
  }
  editing=null;draft=null
  $('editor').close()
  if(accept&&(from!==to||Object.keys(after).length)){
    commit({type:'edit',id,from,to,before,after})
    $('announce').textContent=label(c)+' saved in position '+(to+1)
  }else save()
  if(origin.place==='sheet'){
    revealRow(id)
    focusNode(rowById(id)?.querySelector('.pencil')||$('search'))
  }else if(origin.place==='current')focusNode($('editNext'))
  else focusNode(Array.from($('following').querySelectorAll('button')).find(b=>b.dataset.edit===id)||$('go'))
}
$('editor').oncancel=e=>{e.preventDefault();finishEdit(false)}
$('editor').querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>finishEdit(false))
$('editForm').onsubmit=e=>{e.preventDefault();finishEdit(true)}

function compatible(d){
  if(typeof d?.show?.title!=='string'||typeof d.show.revision!=='string'||!Array.isArray(d.cues)||!d.cues.length)return false
  if(!d.cues.every(c=>['id','scene','department','number',...fields].every(k=>typeof c?.[k]==='string')&&c.id))return false
  const ids=new Set(d.cues.map(c=>c.id))
  const ref=id=>id===null||ids.has(id)
  const changes=a=>Array.isArray(a)&&a.every(ch=>{
    if(!ids.has(ch?.id))return false
    if(ch.type==='edit')return [ch.from,ch.to].every(i=>Number.isInteger(i)&&d.cues[i])&&[ch.before,ch.after].every(values=>values&&Object.keys(values).every(k=>fields.includes(k)&&typeof values[k]==='string'))
    return ['go','jump'].includes(ch.type)&&ref(ch.from)&&ref(ch.to)
  })
  return ids.size===d.cues.length&&ref(d.nextCueId)&&Array.isArray(d.calledCueIds)&&d.calledCueIds.every(id=>ids.has(id))&&changes(d.history)&&changes(d.redoHistory??[])
}
$('fileButton').onclick=()=>{
  $('fileInfo').textContent=data.show.title+' · '+data.show.revision+' · '+data.cues.length+' cues'
  $('fileError').textContent=''
  $('files').showModal()
}
$('files').querySelector('[data-close]').onclick=()=>$('files').close()
$('open').onclick=()=>$('upload').click()
$('upload').onchange=async()=>{
  const file=$('upload').files[0]
  if(!file)return
  $('upload').value=''
  let imported
  try{
    imported=JSON.parse(await file.text())
    if(!compatible(imported))throw new Error()
  }catch{
    $('fileError').textContent='Could not open this show. Choose a cue desk JSON file. Your rehearsal is unchanged.'
    focusNode($('open'))
    return
  }
  if(!$('files').open)return
  data=imported;data.redoHistory??=[]
  department='';$('search').value='';view='desk'
  $('files').close();save();draw(data.nextCueId)
  $('announce').textContent='Opened '+data.show.title+'. '+nextText()
  focusNode($('go').disabled?$('fileButton'):$('go'))
}
function download(content,extension,mime){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'}))
  a.download=data.show.title.replaceAll(' ','-')+'.'+extension
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  $('files').close()
}
$('download').onclick=()=>download(JSON.stringify(data,null,2),'json','application/json')
$('csv').onclick=()=>{
  const keys=['id','scene','department','number','trigger','action','note']
  const quote=s=>'"'+s.replaceAll('"','""')+'"'
  download([keys.join(','),...data.cues.map(c=>keys.map(k=>quote(c[k])).join(','))].join('\r\n')+'\r\n','csv','text/csv')
}
document.addEventListener('keydown',e=>{
  if(!data||e.isComposing||e.keyCode===229||e.altKey||e.defaultPrevented||document.querySelector('dialog[open]'))return
  if(e.target.matches('input,textarea,select')||e.target.isContentEditable){
    if(e.key==='Escape'&&e.target===$('search')){
      e.preventDefault()
      if($('search').value){$('search').value='';filter()}
      else switchView('desk')
    }
    return
  }
  if(e.metaKey||e.ctrlKey){
    if(e.key.toLowerCase()==='z'){e.preventDefault();if(!e.repeat)step(e.shiftKey)}
    return
  }
  if(e.key==='/'){e.preventDefault();switchView('sheet');$('search').focus();return}
  if(phone.matches&&view==='sheet')return
  if(!e.shiftKey&&(e.key.toLowerCase()==='g'||(e.code==='Space'&&(!e.target.closest('button')||e.target===$('go'))))){
    e.preventDefault()
    if(!e.repeat)go()
  }
})
async function start(){
  let workspace
  try{workspace=JSON.parse(localStorage.getItem(storageKey))}catch{}
  if(workspace){
    data=workspace.data
    department=workspace.department
    $('search').value=workspace.search
    view=workspace.view
    draft=workspace.draft
  }else data=await (await fetch('./show.json')).json()
  data.redoHistory??=[]
  save()
  draw(data.nextCueId)
  if(draft)edit(draft.id,draft.origin,draft)
}
start()
