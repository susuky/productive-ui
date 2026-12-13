'use strict'
const $ = id => document.getElementById(id)
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icons = {
  folder:'M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
  import:'M12 3v12m-5-5 5 5 5-5M3 14v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5',
  export:'M12 15V3m-5 5 5-5 5 5M3 14v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5',
  undo:'M9 5 3 11l6 6M3 11h11a7 7 0 0 1 7 7',
  redo:'m15 5 6 6-6 6M21 11H10a7 7 0 0 0-7 7',
  edit:'m4 16-1 5 5-1L21 7l-4-4zm10-10 4 4',
  save:'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z',
  compare:'M10 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h6zm4 0h6a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-6z',
  sort:'M3 5h12M3 10h9M3 15h6M19 5v15m-4-4 4 4 4-4',
  plus:'M5 12h14M12 5v14', minus:'M5 12h14', x:'M6 6l12 12M18 6 6 18',
  check:'m4 12 5 5L20 6', fail:'M12 4 2 21h20zM12 10v4m0 3v.1',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  arrow:'m9 5 7 7-7 7', next:'M4 12h16m-5-5 5 5-5 5',
  sheet:'M3 4h18v16H3zm0 5h18M3 14h18M9 4v16',
  code:'m7 6-6 6 6 6m10 0 6-6-6-6M14 3l-4 18'
}
function icon(k) {
  return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
}
function bindIcons(node) {
  node.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
}
bindIcons(document)

// All arithmetic and comparisons use whole micrometres.
const fields = ['nominal','lower','upper']
const units = ['mm','µm']
const scale = unit => unit==='mm'?1000:1
function microns(value,unit) {
  const match = String(value).trim().match(/^([+-]?)(\d*)(?:\.(\d*))?$/)
  if (!match || !(match[2] || match[3])) return NaN
  const precision = unit==='mm'?3:0
  const frac = (match[3]||'').replace(/0+$/,'')
  if (frac.length>precision) return NaN
  const n=Number(match[1]+match[2]+frac.padEnd(precision,'0'))
  return Number.isSafeInteger(n)?n:NaN
}
function calc(drawing) {
  let min=0,max=0,nominal=0
  const spans=drawing.dimensions.map(d=>{
    const [n,l,h]=fields.map(k=>microns(d[k],d.unit))
    const s=d.direction
    nominal+=s*n
    min+=s*(n+(s===1?l:h))
    max+=s*(n+(s===1?h:l))
    return h-l
  })
  return {min,max,nominal,span:max-min,spans}
}
const nonempty = v => typeof v==='string' && v.trim().length
function errors(d) {
  const e={}
  if(!nonempty(d.id)) e.id='Enter an ID.'
  if(!nonempty(d.name)) e.name='Enter a name.'
  if(!units.includes(d.unit))e.unit='Choose mm or µm.'
  if(![1,-1].includes(d.direction)) e.direction='Use 1 to add or -1 to subtract.'
  const [n,l,h]=fields.map(k=>{
    const m=microns(d[k],d.unit)
    if(!Number.isFinite(m))e[k]=d.unit==='mm'?'Enter mm to 3 decimals or fewer.':'Enter a whole number of µm.'
    return m
  })
  if(n<0)e.nominal='Nominal must be zero or greater.'
  if(l>h)e.upper='Upper must be ≥ lower.'
  if(n+l<0)e.lower='Nominal + lower must be ≥ 0.'
  return e
}
function drawingFrom(data){
  if(!data || !nonempty(data.id) || !nonempty(data.name) || !Array.isArray(data.dimensions))throw Error('Expected an assembly ID, name and dimensions list.')
  const seen = new Set()
  const dimensions=data.dimensions.map((d,i)=>{
    const prefix='Dimension '+(i+1)+' · '
    if(!d || typeof d!=='object')throw Error(prefix+'Expected a dimension record.')
    const e=errors(d)
    if(seen.has(d.id))e.id='Duplicate ID “'+d.id+'”. Give each part a unique ID.'
    for(const k of fields)if(typeof d[k]!=='number')e[k]='Use a number.'
    for(const k in e)throw Error(prefix+k+' — '+e[k])
    seen.add(d.id)
    const {id,name,direction,nominal,lower,upper,unit}=d
    return {id,name,direction,nominal,lower,upper,unit}
  })
  return {id:data.id,name:data.name,dimensions}
}
function verdict(r) {
  if(r.min>0)return ['good','Clearance']
  if(r.max<0)return ['bad','Interference']
  if(r.min===0&&r.max===0)return ['touch','Touching']
  if(r.min===0)return ['touch','May touch']
  if(r.max===0)return ['bad','Interference or touch']
  return ['bad','Possible interference']
}
function badge(r){
  const [kind,label]=verdict(r)
  return '<span class="badge '+kind+'">'+icon(kind==='good'?'check':'fail')+label+'</span>'
}
function project(data,versions) {
  return {data, versions:versions??(data.dimensions.length?[{name:'Original',data}]:[]), past:[],future:[],draft:null}
}
const key='fitline/1/'+location.pathname.replace(/index\.html$/,'')
let db, dirty=false, timer
try{db=JSON.parse(localStorage.getItem(key))}catch{dirty=true}
db??={projects:[project(example)],index:0,unit:'mm',ranked:false}
let current=db.projects[db.index]
const drawing=()=>current.data
const fmt=(v,unit=db.unit)=>(v/scale(unit)).toFixed(unit==='mm'?3:0)
const signed=(value,u)=> (value>0?'+':'')+fmt(value,u)
const display=v=>String(v).replace(/^-/, '−')
const physical=(n,u)=>n/scale(u)
function persist(){
  try{ localStorage.setItem(key,JSON.stringify(db));dirty=false }catch{dirty=true}
  $('save-warning').hidden=!dirty
  $('storage').innerHTML=dirty?'Unsaved':icon('check')+'Saved locally'
}
function announce(message){
  clearTimeout(timer)
  $('notice').textContent=message
  timer=setTimeout(()=>{$('notice').textContent=''},2800)
}
$('retry').onclick=()=>{persist();if(!dirty)announce('Saved locally')}
function showGauge(r) {
  const lo=Math.min(r.min,r.nominal,0),hi=Math.max(r.max,r.nominal,0)
  const domain=hi-lo||1
  const position=v=>hi===lo?50:5+90*(v-lo)/domain
  const zero=position(0),start=position(r.min),end=position(r.max),nom=position(r.nominal)
  // Use separate signed segments so crossing zero visibly changes the instrument.
  const segment=(a,b,style)=> b>a?'<i class="band '+style+'" style="left:'+a+'%;width:'+(b-a)+'%"></i>':''
  const tick=(p,cl)=>'<i class="'+cl+'" style="left:'+p+'%"></i>'
  let marks=''
  for(let i=0;i<=50;i++)marks+=tick(i*2,'graduation'+(i%5?'':' long'))
  $('gauge').innerHTML='<div class="ruler" aria-hidden="true">'+marks+
    '<div class="track">'+segment(start,Math.min(zero,end),'negative')+segment(Math.max(zero,start),end,'positive')+
    tick(start,'stop')+tick(end,'stop')+tick(nom,'needle')+tick(zero,'zero')+
    '<span class="origin" style="left:'+zero+'%">0</span></div></div>'+
    '<div class="key"><span><i class="'+(r.min<0?(r.max<=0?'red':'both'):'')+'"></i>Range</span><span><b></b>Nominal</span><span>0 = touching</span></div>'
}
function showResults(data,r) {
  $('mm').setAttribute('aria-pressed',db.unit==='mm')
  $('um').setAttribute('aria-pressed',db.unit==='µm')
  const empty=!data.dimensions.length
  $('gauge').hidden=empty
  $('verdict').innerHTML=empty?'':badge(r)
  $('range').innerHTML=empty?'—':'<span><span class="sr">Minimum </span>'+display(fmt(r.min))+'</span>'+icon('next')+'<span><span class="sr">Maximum </span>'+display(fmt(r.max))+'</span><small>'+db.unit+'</small>'
  $('stats').innerHTML=empty?'No dimensions':'<span>Nominal <strong>'+display(fmt(r.nominal))+' '+db.unit+'</strong></span><span>Span <strong>'+fmt(r.span)+' '+db.unit+'</strong></span>'
  if(!empty)showGauge(r)
}
function partRow(d,i,r,largest){
  const width=r.spans[i]
  const ratio=r.span?width/r.span:0
  const max=largest>0&&width===largest
  const value=k=>display((k!=='nominal'&&d[k]>0?'+':'')+d[k])
  return '<button class="part'+(max?' biggest':'')+'" data-row="'+i+'" title="Edit '+esc(d.name)+'">'+
    '<span class="sr">Edit dimension, '+(d.direction===1?'add':'subtract')+' </span>'+
    '<span class="partname"><b class="sign '+(d.direction===1?'add':'')+'">'+icon(d.direction===1?'plus':'minus')+'</b><span>'+esc(d.name)+'<small>'+esc(d.id)+'</small></span></span>'+
    fields.map(k=>'<span data-field="'+k+'"><small>'+k+'</small>'+value(k)+'</span>').join('')+
    '<span class="rowunit" data-field="unit">'+d.unit+'</span>'+
    '<span class="impact"><span class="sr">'+(max?'Largest ':'')+'contribution </span><span class="bar"><i style="width:'+(largest?100*width/largest:0)+'%"></i></span><span>'+fmt(width)+' '+db.unit+'</span><small>'+(ratio*100).toFixed(1)+'%</small></span><span class="edit">'+icon('edit')+'</span></button>'
}
function render(){
  const data=drawing(),r=calc(data)
  $('name').textContent=data.name
  document.title=data.name+' · Fitline'
  $('assembly-id').textContent=data.id
  $('undo').disabled=!current.past.length
  $('redo').disabled=!current.future.length
  $('undo').title='Undo '+(current.past.at(-1)?.label||'')
  $('redo').title='Redo '+(current.future.at(-1)?.label||'')
  $('sort').setAttribute('aria-pressed',db.ranked)
  $('sort').title=db.ranked?'Return to drawing order':'Sort by contribution'
  $('n').textContent=data.dimensions.length
  $('empty').hidden=!!data.dimensions.length
  $('sort').disabled=$('version').disabled=!data.dimensions.length
  $('compare').disabled=!data.dimensions.length&&!current.versions.length
  showResults(data,r)
  const largest=r.spans.reduce((x,y)=>Math.max(x,y),0)
  const ids=data.dimensions.map((_,i)=>i)
  if(db.ranked)ids.sort((a,b)=>r.spans[b]-r.spans[a])
  $('rows').innerHTML=ids.map(i=>partRow(data.dimensions[i],i,r,largest)).join('')
  $('sum').textContent=data.dimensions.length?'Total contribution   '+fmt(r.span)+' '+db.unit:''
}
function reveal(id,focus=false){
  const i=drawing().dimensions.findIndex(d=>d.id===id)
  const target=i<0?$('add'):document.querySelector('[data-row="'+i+'"]')
  if(focus)target.focus({preventScroll:true})
  target.scrollIntoView({block:'nearest'})
  if(i>=0){
    target.classList.add('flash')
    setTimeout(()=>target.classList.remove('flash'),1850)
  }
}
function commit(data,label,id){
  if(JSON.stringify(data)===JSON.stringify(drawing())){persist();return false}
  current.past.push({data:drawing(),label,id})
  current.future=[]
  current.data=data
  persist();render()
  if(id)reveal(id,true)
  announce(label)
  return true
}
function travel(redo=false){
  const from=redo?current.future:current.past
  const to=redo?current.past:current.future
  const item=from.pop()
  if(!item)return
  to.push({...item,data:drawing()})
  current.data=item.data
  persist();render()
  if(item.id && drawing().dimensions.some(d=>d.id===item.id))reveal(item.id)
  else $('range').scrollIntoView({block:'nearest'})
  if(document.activeElement.disabled)$(redo?'undo':'redo').focus({preventScroll:true})
  announce((redo?'Redid · ':'Undid · ')+item.label)
}
$('undo').onclick=()=>travel()
$('redo').onclick=()=>travel(true)
$('sort').onclick=()=>{db.ranked=!db.ranked;persist();render()}
for(const id of ['mm','um'])$(id).onclick=()=>{db.unit=id==='mm'?'mm':'µm';persist();render()}
document.addEventListener('keydown',e=>{
  if(dialog.open || !(e.ctrlKey||e.metaKey) || e.altKey)return
  const k=e.key.toLowerCase()
  if(k==='z'||k==='y'){e.preventDefault();travel(k==='y'||e.shiftKey)}
  if(k==='s'){e.preventDefault();$('version').click()}
})

const dialog=$('dialog')
let discard=null
function closeDialog(){
  discard?.()
  discard=null
  if(dialog.open)dialog.close()
}
dialog.addEventListener('cancel',event=>{event.preventDefault();closeDialog()})
function openDialog(title,body,buttons='',mode=''){
  discard=null
  $('notice').textContent=''
  dialog.className=mode
  dialog.innerHTML='<div class="dhead"><h2 id="heading">'+title+'</h2><button id="close" aria-label="Close" data-icon="x"></button></div>'+
    '<form novalidate><div class="body">'+body+'</div>'+buttons+'</form>'
  if(mode==='editor'){
    const scrolling=document.createElement('div')
    scrolling.className='edit-scroll'
    const body=dialog.querySelector('.body')
    body.before(scrolling)
    scrolling.append(body,$('preview'))
  }
  bindIcons(dialog)
  $('close').onclick=closeDialog
  if($('cancel'))$('cancel').onclick=closeDialog
  dialog.querySelector('form').onsubmit=e=>e.preventDefault()
  if(!dialog.open)dialog.showModal()
  else $('close').focus()
}
function done(label,extra=''){
  return '<div class="footer">'+extra+'<button type="button" id="cancel">Cancel</button><button type="submit" id="ok" class="primary">'+label+'</button></div>'
}
function input(field,label,value,attributes='',suffix=''){
  return '<div class="field"><label for="f-'+field+'">'+label+'</label><div class="holder"><input id="f-'+field+'" autocomplete="off" aria-describedby="error-'+field+'" value="'+esc(value)+'" '+attributes+'>'+suffix+'</div><span id="error-'+field+'" class="error"></span></div>'
}
function errorsFor(list,focus=false){
  const fields=dialog.querySelectorAll('input,select')
  let first
  for(const el of fields) {
    const k=el.id.slice(2)
    if(!$('error-'+k))continue
    const msg=list[k]||''
    $('error-'+k).textContent=msg
    el.setAttribute('aria-invalid',!!msg)
    if(msg)first??=el
  }
  if(focus)first?.focus()
  return !!first
}
function submit(action) {
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();action()}
}
function focusInput(field){
  const el=$('f-'+field)
  el.focus()
  if(el.select)el.select()
}
function nextId(list,prefix){
  let i=list.length+1
  while(list.some(o=>o.id===prefix+i))i++
  return prefix+i
}
function resultText(r){
  return display(fmt(r.min))+' → '+display(fmt(r.max))+' '+db.unit
}
function editPart(index,field,resume=false){
  const data=drawing(),list=data.dimensions,original=list[index],add=!original
  const raw=resume?current.draft.part:(original??{id:nextId(list,'d'),name:'',direction:1,nominal:'',lower:0,upper:0,unit:'mm'})
  const position=resume?current.draft.position:(add?list.length:index)
  const unitOptions=units.map(u=>'<option '+(raw.unit===u?'selected':'')+'>'+u+'</option>').join('')
  const order=list.length+(add?1:0)
  const posField=order>1?'<div class="field"><label for="f-position">Position</label><select id="f-position">'+Array.from({length:order},(_,i)=>'<option value="'+i+'" '+(position===i?'selected':'')+'>'+(i+1)+' of '+order+'</option>').join('')+'</select></div>':''
  const values=fields.map((k,i)=>input(k,['Nominal','Lower','Upper'][i],raw[k],'inputmode="decimal" spellcheck="false"',i?'<button type="button" class="negate" aria-label="Change sign of '+k+'" title="Change sign" data-negate="'+k+'">±</button>':'')).join('')
  openDialog(add?'Add dimension':'Edit dimension',
    '<div class="editgrid">'+input('name','Part name',raw.name)+input('id','Part ID',raw.id,add?'':'readonly')+'</div>'+
    '<div class="editgrid controls"><div class="field"><label for="f-direction">Direction</label><select id="f-direction"><option value="1">+ Add</option><option value="-1">− Subtract</option></select></div>'+
    '<div class="field"><label for="f-unit">Unit</label><select id="f-unit">'+unitOptions+'</select></div>'+posField+'</div>'+
    '<fieldset><legend id="deviation-label">Drawing values · '+raw.unit+'</legend><div class="values">'+values+'</div></fieldset>'+
    '<p class="tip">Lower and upper are signed deviations from nominal.</p><p id="limits"></p>',
    '<div class="preview" id="preview" role="status"></div>'+done(add?'Add dimension':'Apply changes',add?'':'<button type="button" id="delete" class="danger" data-icon="trash" aria-label="Delete dimension" title="Delete dimension"><span>Delete</span></button>'),'editor')
  $('f-direction').value=raw.direction
  let unit=raw.unit
  const read=()=>({
    id:original?.id??$('f-id').value,name:$('f-name').value,direction:+$('f-direction').value,
    nominal:$('f-nominal').value.trim(),lower:$('f-lower').value.trim(),upper:$('f-upper').value.trim(),unit
  })
  const getPos=()=>Number($('f-position')?.value||0)
  const proposed=p=>{
    const d={...p}
    fields.forEach(k=>d[k]=physical(microns(p[k],unit),unit))
    const dimensions=list.slice()
    if(!add)dimensions.splice(index,1)
    dimensions.splice(getPos(),0,d)
    return {...data,dimensions}
  }
  const clearDraft=()=>{current.draft=null;persist()}
  discard=clearDraft
  const before=calc(data)
  let touched=new Set()
  function update(final=false){
    const p=read(),e=errors(p)
    if(add&&list.some(d=>d.id===p.id))e.id='This ID is in use.'
    const names=Object.keys(e)
    const show=final?e:Object.fromEntries(Object.entries(e).filter(([k])=>touched.has(k)||fields.includes(k)&&[...touched].some(t=>fields.includes(t))))
    errorsFor(show,final)
    const invalid=names.some(k=>fields.includes(k))
    $('limits').textContent=invalid?'':'Length limits   '+fmt(microns(p.nominal,unit)+microns(p.lower,unit),unit)+' to '+fmt(microns(p.nominal,unit)+microns(p.upper,unit),unit)+' '+unit
    if(invalid) {
      $('preview').innerHTML='<span>Current gap</span><strong>'+(list.length?resultText(before):'—')+'</strong>'
    }else{
      const q=calc(proposed(p))
      $('preview').innerHTML='<div class="line"><b>Gap preview</b>'+badge(q)+'</div><strong>'+resultText(q)+'</strong>'+
        (list.length?'<div class="differences"><span>Δ min '+display(signed(q.min-before.min))+'</span><span>Δ max '+display(signed(q.max-before.max))+' '+db.unit+'</span></div>':'')
    }
    return names.length?null:proposed(p)
  }
  function change(e){
    const target=e.target
    touched.add(target.id.slice(2))
    if(target.id==='f-unit'&&unit!==target.value){
      const p=read()
      const invalid=fields.find(k=>p[k]&&!Number.isFinite(microns(p[k],unit)))
      if(invalid){target.value=unit;touched.add(invalid);update();$('f-'+invalid).focus();return}
      for(const k of fields)if(p[k])$('f-'+k).value=physical(microns(p[k],unit),target.value)
      unit=target.value
      $('deviation-label').textContent='Drawing values · '+unit
    }
    current.draft={index:add?-1:index,part:read(),position:getPos()}
    persist();update()
  }
  dialog.querySelector('form').oninput=change
  dialog.querySelectorAll('[data-negate]').forEach(b=>b.onclick=()=>{
    const el=$('f-'+b.dataset.negate)
    el.value=el.value.startsWith('-')?el.value.slice(1):'-'+el.value.replace(/^\+/,'')
    el.focus();change({target:el})
  })
  if(!add)$('delete').onclick=()=>{
    const dimensions=list.filter((_,i)=>i!==index)
    closeDialog()
    commit({...data,dimensions},'Removed '+original.name)
    reveal(dimensions[Math.min(index,dimensions.length-1)]?.id,true)
  }
  submit(()=>{
    const next=update(true)
    if(!next)return
    const d=next.dimensions[getPos()]
    closeDialog()
    if(!commit(next,(add?'Added ':'Updated ')+d.name,d.id))reveal(d.id,true)
  })
  if(resume)touched=new Set(['id','nominal','lower','upper'])
  update()
  if(matchMedia('(pointer:fine)').matches)focusInput(field||(add?'name':'nominal'))
  else if(field)focusInput(field)
}
$('add').onclick=$('first').onclick=()=>editPart(-1)
$('rows').onclick=e=>{
  const b=e.target.closest('[data-row]')
  if(b)editPart(+b.dataset.row,e.target.closest('[data-field]')?.dataset.field)
}
function activate(index){
  db.index=index
  current=db.projects[index]
  db.ranked=false
  persist();render()
  window.scrollTo(0,0)
  $('file').focus({preventScroll:true})
  if(current.draft)editPart(current.draft.index,null,true)
}
function openProject(p){
  db.projects.push(p)
  activate(db.projects.length-1)
}
function metadata(create=false) {
  const data=drawing()
  openDialog(create?'New assembly':'Edit assembly',
    input('name','Assembly name',create?'':data.name)+input('id','Assembly ID',create?nextId(db.projects.map(p=>p.data),'a'):data.id,create?'':'readonly'),
    done(create?'Create assembly':'Apply changes'))
  focusInput('name')
  submit(()=>{
    const name=$('f-name').value,id=$('f-id').value,e={}
    if(!nonempty(name))e.name='Enter an assembly name.'
    if(!nonempty(id))e.id='Enter an assembly ID.'
    if(errorsFor(e,true))return
    closeDialog()
    if(create)openProject(project({name,id,dimensions:[]}))
    else commit({...data,name},'Renamed assembly')
  })
}
$('rename').onclick=()=>metadata()
function option(id,ico,label,detail=''){
  return '<button type="button" id="'+id+'" class="option" data-icon="'+ico+'"><span>'+esc(label)+(detail?'<small>'+esc(detail)+'</small>':'')+'</span>'+icon('arrow')+'</button>'
}
function files(){
  const records=db.projects.map((p,i)=>{
    const data=p.data
    return '<button type="button" data-project="'+i+'" class="option record" '+(i===db.index?'aria-current="true"':'')+'><span>'+esc(data.name)+'<small>'+esc(data.id)+' · '+data.dimensions.length+' dimensions · '+p.versions.length+' versions</small></span><span>'+(data.dimensions.length?resultText(calc(data)):'—')+'</span>'+(i===db.index?icon('check'):icon('arrow'))+'</button>'
  }).reverse()
  openDialog('File',option('new','plus','New assembly')+option('load','import','Import JSON')+
    option('out','export','Export files')+'<h3>Open saved assembly</h3><div class="list">'+records.join('')+'</div>'+
    '<p class="tip">'+(dirty?'Changes are in this tab. Retry local save from the main screen.':'Saved automatically in this browser.')+'</p>')
  $('new').onclick=()=>metadata(true)
  $('load').onclick=importer
  $('out').onclick=exporter
  dialog.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>{
    closeDialog();activate(+b.dataset.project)
  })
}
$('file').onclick=files
function importer(){
  openDialog('Import JSON','<p>Open an assembly or project as a new copy.</p><label for="upload">JSON file</label><input id="upload" type="file" accept="application/json,.json"><p class="error" role="alert" id="file-error"></p>',done('Open assembly'))
  const upload=$('upload')
  const parse=async()=>{
    const file=upload.files[0]
    if(!file){$('file-error').textContent='Choose a JSON file.';return}
    try {
      const value=JSON.parse(await file.text())
      if(!dialog.open||$('upload')!==upload||upload.files[0]!==file)return
      let data,versions
      if(value?.assembly&&Array.isArray(value.versions)){
        data=drawingFrom(value.assembly)
        versions=value.versions.map(v=>{
          if(!nonempty(v?.name)||v.data?.id!==data.id)throw Error('Check the version name and assembly ID.')
          return {name:v.name,data:drawingFrom(v.data)}
        })
      }else data=drawingFrom(value)
      closeDialog()
      openProject(project(data,versions))
      announce('Imported '+data.name)
    }catch(e){
      if($('upload')===upload)$('file-error').textContent=e instanceof SyntaxError?'Invalid JSON. Correct the file and choose it again.':e.message
    }
  }
  upload.onchange=()=>{$('file-error').textContent=''}
  submit(parse)
}
$('import').onclick=importer
function csv(data){
  const r=calc(data)
  const head='assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm'
  const cell=x=>typeof x==='string'?'"'+x.replaceAll('"','""')+'"':x
  const lines=data.dimensions.map((d,i)=>[data.id,data.name,d.id,d.name,d.direction,d.nominal,d.lower,d.upper,d.unit,...[r.spans[i],r.nominal,r.min,r.max].map(q=>fmt(q,'mm'))].map(cell).join(','))
  return [head,...lines].join('\r\n')+'\r\n'
}
function download(file,body,type) {
  const a=document.createElement('a')
  const url=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}))
  a.href=url;a.download=file
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function exporter(){
  const data=drawing(),base=data.id.replace(/[\\/:*?"<>|]/g,'_')
  openDialog('Export','<h3>'+esc(data.name)+'</h3>'+
    option('json','code','Assembly JSON','Editable dimensions in drawing order')+
    option('csv','sheet','Spreadsheet CSV','Dimensions, contributions and gap results in mm')+
    option('project','save','Project JSON','Assembly and all '+current.versions.length+' saved versions'))
  $('csv').disabled=!data.dimensions.length
  $('json').onclick=()=>download(base+'.json',JSON.stringify(data,null,2),'application/json')
  $('csv').onclick=()=>download(base+'.csv',csv(data),'text/csv')
  $('project').onclick=()=>download(base+'.fitline.json',JSON.stringify({assembly:data,versions:current.versions},null,2),'application/json')
}
$('export').onclick=exporter

function saveVersion(thenCompare=false){
  const versions=current.versions
  let i=1
  while(versions.some(v=>v.name==='Version '+i))i++
  const data=drawing()
  openDialog('Save version',input('name','Version name','Version '+i)+'<p>'+esc(data.name)+' · '+resultText(calc(data))+'</p>',done('Save version'))
  focusInput('name')
  submit(()=>{
    const name=$('f-name').value.trim()
    const err=!name?'Enter a version name.':name==='Current'||versions.some(v=>v.name===name)?'Choose a different name.':''
    if(errorsFor({name:err},true))return
    versions.push({name,data})
    persist()
    if(thenCompare)compare()
    else {closeDialog();announce((dirty?'Added in this tab · ':'Saved version · ')+name)}
  })
}
$('version').onclick=()=>saveVersion()
function comparisonOptions(selection){
  return [{name:'Current'},...current.versions].map((v,i)=>'<option value="'+i+'" '+(i===selection?'selected':'')+'>'+esc(v.name)+'</option>').reverse().join('')
}
function versionRecord(i) {
  return i===0?{name:'Current',data:drawing()}:current.versions[i-1]
}
function deltaPart(a,b){
  const byId=new Map()
  a.dimensions.forEach((d,i)=>byId.set(d.id,[d,null,i,-1]))
  b.dimensions.forEach((d,i)=>{
    const rec=byId.get(d.id)||[null,null,-1,-1]
    rec[1]=d;rec[3]=i;byId.set(d.id,rec)
  })
  const describe=(d,i)=>d?'<div><b>'+esc(d.name)+'</b><small>#'+(i+1)+' · '+(d.direction===1?'Add':'Subtract')+' '+d.nominal+' '+d.unit+'</small><small>Lower '+display(d.lower)+' · Upper '+display(d.upper)+'</small><small>Span '+fmt(microns(d.upper,d.unit)-microns(d.lower,d.unit))+' '+db.unit+'</small></div>':'<div>—</div>'
  let parts=''
  if(a.name!==b.name)parts+='<h4>Assembly</h4><div class="twocol"><div>'+esc(a.name)+'</div><div>'+esc(b.name)+'</div></div>'
  for(const [id,[d,f,i,j]] of byId){
    if(i===j && Object.keys(d).every(k=>d[k]===f[k]))continue
    parts+='<h4>'+esc(id)+' · '+(!d?'Added':!f?'Removed':'Changed')+'</h4><div class="twocol">'+describe(d,i)+describe(f,j)+'</div>'
  }
  return parts||'<p>Identical dimensions</p>'
}
function compare(){
  const choices=side=>'<div class="field"><label for="'+side+'">'+(side==='from'?'From':'To')+'</label><select id="'+side+'">'+comparisonOptions(side==='from'?current.versions.length:0)+'</select></div>'
  const picker='<div class="twocol">'+choices('from')+choices('to')+'</div>'
  const save='<button type="button" id="snap" data-icon="save" '+(drawing().dimensions.length?'':'disabled')+'>Save version</button>'
  if(!current.versions.length) {
    openDialog('Compare versions','<p>Save your current dimensions, then edit a part to compare the gap.</p>'+save)
    $('snap').onclick=()=>saveVersion()
    return
  }
  openDialog('Compare versions',picker+'<div id="comparison"></div>',
    '<div class="footer">'+save+'<button type="button" id="restore" class="primary">Restore “From”</button></div>','compare')
  function draw(){
    const left=versionRecord(+$('from').value),right=versionRecord(+$('to').value)
    const a=calc(left.data),b=calc(right.data),hasA=left.data.dimensions.length,hasB=right.data.dimensions.length
    const metrics=[['min','Minimum'],['nominal','Nominal'],['max','Maximum'],['span','Span']]
    $('comparison').innerHTML='<div class="twocol statusline"><div>'+(hasA?badge(a):'Empty')+'</div><div>'+(hasB?badge(b):'Empty')+'</div></div>'+
      '<table><thead><tr><th>Gap · '+db.unit+'</th><th>From</th><th>To</th><th>Delta</th></tr></thead><tbody>'+
      metrics.map(([k,title])=>'<tr><th scope="row">'+title+'</th><td>'+(hasA?display(fmt(a[k])):'—')+'</td><td>'+(hasB?display(fmt(b[k])):'—')+'</td><td>'+(hasA&&hasB?display(signed(b[k]-a[k])):'—')+'</td></tr>').join('')+
      '</tbody></table><h3>Changes</h3><div class="twocol labels"><b>'+esc(left.name)+'</b><b>'+esc(right.name)+'</b></div>'+deltaPart(left.data,right.data)
    $('restore').disabled=$('from').value==='0'||left.data===drawing()
    $('restore').title='Restore '+left.name+' as the current assembly'
  }
  $('from').onchange=$('to').onchange=draw
  $('snap').onclick=()=>saveVersion(true)
  $('restore').onclick=()=>{
    const v=versionRecord(+$('from').value)
    closeDialog()
    commit(v.data,'Restored '+v.name)
  }
  draw()
}
$('compare').onclick=compare
persist();render()
if(current.draft)editPart(current.draft.index,null,true)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./worker.js').catch(()=>{})
