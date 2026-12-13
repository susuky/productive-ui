'use strict'
const $=selector=>document.querySelector(selector)
const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const esc=escapeHTML
const strokes={
 folder:'M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v2M4 20h15l3-10H6L3 20V7',
 save:'M4 3h12l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM7 3v6h9V3M7 21v-8h10v8',
 down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 edit:'m16 4 4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Z',
 undo:'m8 5-5 5 5 5m-5-5h11q7 0 7 7v2',
 redo:'m16 5 5 5-5 5m5-5H10q-7 0-7 7v2',
 compare:'M3 5h7v14H3ZM14 5h7v14h-7Z',
 sort:'M3 5h12M3 11h9M3 17h5m10-9v12l-4-4m4 4 4-4',
 plus:'M5 12h14M12 5v14',close:'M5 5l14 14M5 19 19 5',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 16v-5m0-3v-.1',
 check:'m4 12 5 5L20 6',right:'m9 6 6 6-6 6',
 up:'M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 warn:'M11 4q1-2 2 0l9 15q1 2-2 2H4q-3 0-2-2ZM12 10v4m0 3v.1',
 document:'M5 3h9l5 5v13H5ZM14 3v6h5M9 13h6m-6 4h5',
 sheet:'M3 4h18v16H3ZM3 9h18M3 14h18M10 9v11',
 box:'m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7 5l9 5',
 disk:'M4 4h16l2 10v5H2v-5ZM2 14h20m-4 2.5h-2'
}
const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+strokes[key]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
const prefix='stackline:'+new URL('.',location.href).pathname+':'
const activeKey=prefix+'active'
const recordPrefix=prefix+'assembly:'
let work,ref,dirty=false,returnTo,toastTimer
const current=()=>work.current
const modal=$('#modal')
function announce(message){
 clearTimeout(toastTimer)
 $('#toast').textContent=message
 toastTimer=setTimeout(()=>$('#toast').textContent='',2800)
}
function newWork(data,initial){
 return {current:data,past:[],future:[],versions:initial?[{name:initial,record:clone(data),at:Date.now()}]:[],unit:'mm',ranked:false,draft:null}
}
function selectWork(w,id){
 work=w
 ref=id||recordPrefix+Date.now()
 persist()
 render()
 scrollTo(0,0)
}
function persist(){
 try{
  work.updated=Date.now()
  localStorage.setItem(ref,JSON.stringify(work))
  localStorage.setItem(activeKey,ref)
  dirty=false
 }catch{dirty=true}
 showStorage()
 return !dirty
}
function showStorage(){
 $('#saveError').hidden=!dirty
 $('#state').innerHTML=dirty?icon('warn')+'Unsaved':icon('check')+'Saved locally'
 if($('#draftWarning'))$('#draftWarning').hidden=!dirty
}
function listFiles(){
 const files=[]
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i)
   if(key.startsWith(recordPrefix))files.push({key,entry:JSON.parse(localStorage.getItem(key))})
  }
 }catch{}
 return files.sort((a,b)=>b.entry.updated-a.entry.updated)
}
function start(){
 try{
  ref=localStorage.getItem(activeKey)
  if(ref)work=JSON.parse(localStorage.getItem(ref))
 }catch{}
 if(work)render()
 else selectWork(newWork(example,'Original'))
 if(work.draft)editor(work.draft.index,work.draft)
 if(location.protocol==='file:')$('#offline').innerHTML=icon('disk')+'Offline file'
 else if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
   $('#offline').innerHTML=icon('disk')+'Available offline'
  }).catch(()=>$('#offline').textContent='Offline cache unavailable')
 }
}
function commit(data,action,target=null){
 if(JSON.stringify(data)===JSON.stringify(current())){persist();return false}
 work.past.push({record:current(),action,target})
 work.future=[]
 work.current=data
 persist()
 render()
 return true
}
function historyStep(forward){
 const [from,to]=forward?[work.future,work.past]:[work.past,work.future]
 if(!from.length)return
 const {record,action,target}=from.pop()
 to.push({record:current(),action,target})
 work.current=record
 persist()
 render()
 reveal(target,forward?'#undo':'#redo')
 announce((forward?'Redid ':'Undid ')+action)
}
function reveal(id,fallback='#add'){
 const target=[...document.querySelectorAll('.part')].find(b=>b.dataset.part===id)
 const el=target||$(fallback)
 el.focus({preventScroll:true})
 el.scrollIntoView({block:'nearest'})
 if(target){
  target.classList.add('changed')
  setTimeout(()=>target.classList.remove('changed'),1600)
 }
}
function show(title,body,focus,wide=false){
 if(!modal.open)returnTo=document.activeElement
 modal.className=wide?'large':''
 modal.innerHTML='<div class="dialogHead flex"><h2 id="modalName">'+esc(title)+'</h2><button class="square" data-close aria-label="Close">'+icon('close')+'</button></div>'+body
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 modal.querySelectorAll('[data-close]').forEach(button=>button.onclick=closeDialog)
 if(focus&&$(focus))$(focus).focus({preventScroll:true})
}
function closeDialog(){
 if(modal.dataset.editing){
  work.draft=null
  delete modal.dataset.editing
  persist()
 }
 modal.close()
 modal.replaceChildren()
 if(returnTo?.isConnected)returnTo.focus({preventScroll:true})
}
modal.oncancel=e=>{e.preventDefault();closeDialog()}
const unitPicker=(key,unit)=>'<div id="'+key+'" class="switch flex" role="group" aria-label="Units">'+['mm',UM].map(u=>'<button type="button" data-unit="'+u+'" aria-pressed="'+(u===unit)+'">'+u+'</button>').join('')+'</div>'
const stats=(g,u)=>'<div class="stats '+([g.min,g.nominal,g.max].some(x=>fmt(x,u).length>6)?'long':'')+'">'+[['min','Minimum'],['nominal','Nominal'],['max','Maximum']].map(([k,label])=>'<div><span>'+label+'</span><strong data-value="'+k+'">'+(g.empty?'—':fmt(g[k],u))+'</strong></div>').join('')+'</div>'
const status=g=>'<span class="badge '+g.mode+'">'+icon(g.mode==='safe'?'check':'warn')+esc(g.status)+'</span>'
function ruler(g,unit){
 // Position signed endpoints, the nominal and contact on the same linear scale.
 const lo=Math.min(0,g.min,g.nominal), hi=Math.max(0,g.max,g.nominal)
 const pad=(hi-lo||10)*.06
 const at=v=>100*(v-lo+pad)/(hi-lo+2*pad)
 const zero=at(0),mn=at(g.min),mx=at(g.max),n=at(g.nominal)
 const keyColor=g.max<=0&&g.min<0?'#ff9986':g.min<0?'linear-gradient(to right,#ff9986 50%,var(--mint) 50%)':'var(--mint)'
 const ticks=Array.from({length:81},(_,i)=>'<i style="left:'+i*1.25+'%;height:'+(i%10===0?22:i%5===0?14:7)+'px"></i>').join('')
 return '<div class="scale" aria-hidden="true"><div class="ruler"><div class="ticks">'+ticks+'</div>'+
  '<div class="negative" style="width:'+zero+'%"></div><div class="zero" style="left:'+zero+'%"><span>0</span></div>'+
  '<div class="band" style="left:'+mn+'%;width:'+(mx-mn)+'%;--cut:'+Math.min(100,Math.max(0,(zero-mn)*100/(mx-mn||1)))+'%"></div>'+
  '<div class="diamond" style="left:'+n+'%"></div></div><div class="legend flex" style="--key:'+keyColor+'"><span><b></b>Gap range</span><span><b></b>Nominal</span><span>Span <strong>'+fmt(g.total,unit)+' '+unit+'</strong></span></div></div>'
}
function renderResult(){
 const g=analyze(current()),u=work.unit
 $('#result').innerHTML='<div class="readout"><div class="flex line"><h2>Assembly gap</h2>'+(!g.empty?status(g):'')+unitPicker('displayUnit',u)+'</div>'+stats(g,u)+'</div>'+
 (!g.empty?ruler(g,u):'<p class="empty">Add the first dimension to calculate the gap.</p>')
 $('#displayUnit').onclick=e=>{
  const u=e.target.dataset.unit
  if(!u)return
  work.unit=u
  persist()
  renderResult()
  $('#displayUnit button[aria-pressed=true]').focus({preventScroll:true})
 }
}
function renderParts(){
 const data=current(),g=analyze(data)
 const parts=data.dimensions.map((r,i)=>({r,i,width:span(r)}))
 if(work.ranked)parts.sort((a,b)=>b.width-a.width)
 $('#count').textContent=parts.length
 $('#rank').setAttribute('aria-pressed',work.ranked)
 $('#rank').title=work.ranked?'Return to drawing order':'Rank by contribution'
 $('#rank').setAttribute('aria-label',work.ranked?'Ranked by impact, return to drawing order':'Rank by impact, sort by contribution')
 $('#rank .wide').textContent=work.ranked?'Ranked by impact':'Rank by impact'
 $('#parts').innerHTML=parts.map(({r,i,width})=>{
  const share=g.total>0?+(100*width/g.total).toFixed(1):0
  const ratio=g.largest?100*width/g.largest:0
  const top=g.largest>0&&width===g.largest
  const sign=r.direction===1?'+':'−'
  return '<button class="columns part" data-index="'+i+'" data-part="'+esc(r.id)+'" title="Edit '+esc(r.name)+'">'+
   '<span class="partName"><b class="sign '+(r.direction===1?'add':'')+'">'+sign+'</b><span><strong>'+esc(r.name)+'</strong><small>'+esc(r.id)+'</small></span></span>'+
   '<span class="nom" data-focus="nominal"><span class="sr">Nominal </span>'+fmt(micro(r.nominal,r.unit),r.unit)+' <small>'+r.unit+'</small></span>'+
   '<span class="lower" data-focus="lower"><small>Lower </small>'+signed(micro(r.lower,r.unit),r.unit)+'</span>'+
   '<span class="upper" data-focus="upper"><small>Upper </small>'+signed(micro(r.upper,r.unit),r.unit)+'</span>'+
   '<span class="impact '+(top?'leading':'')+'"><span class="sr">Contribution </span><span class="flex"><strong>'+width+' µm</strong><small>'+share+'%</small></span><span class="track"><i style="width:'+ratio+'%"></i></span></span>'+
   icon('right')+'</button>'
 }).join('')||'<p class="empty">No dimensions yet</p>'
}
function render(){
 document.title=current().name+' · Stackline'
 $('#name').textContent=current().name
 $('#identifier').textContent=current().id
 showStorage()
 for(const [sel,stack,label] of [['#undo',work.past,'Undo'],['#redo',work.future,'Redo']]){
  $(sel).disabled=!stack.length
  $(sel).title=label+(stack.length?' '+stack.at(-1).action:'')
 }
 renderResult()
 renderParts()
}
$('#rank').onclick=()=>{work.ranked=!work.ranked;persist();renderParts()}
$('#parts').onclick=e=>{
 const button=e.target.closest('.part')
 if(button)editor(+button.dataset.index,null,e.target.closest('[data-focus]')?.dataset.focus||'nominal')
}
$('#undo').onclick=()=>historyStep(false)
$('#redo').onclick=()=>historyStep(true)
$('#retry').onclick=()=>{if(persist()){announce('Saved locally');$('#save').focus()}}
$('#rescue').onclick=()=>download('archive')
$('#add').onclick=()=>editor(-1)
document.addEventListener('keydown',e=>{
 if(modal.open||e.isComposing||!(e.ctrlKey||e.metaKey)||e.altKey)return
 const k=e.key.toLowerCase()
 if(k==='z'||k==='y'){
  e.preventDefault()
  historyStep(k==='y'||e.shiftKey)
 }else if(k==='s'){
  e.preventDefault()
  saveVersion()
 }
})
function textField(id,label,value='',extra=''){
 return '<label class="field"><span>'+label+'</span><input id="'+id+'" type="text" value="'+esc(value)+'" autocomplete="off" '+extra+'></label>'
}
const errorBox='<p class="error" id="problem" role="alert" hidden></p>'
function problem(message,el){
 const p=$('#problem')
 p.hidden=!message
 p.textContent=message||''
 modal.querySelectorAll('[aria-invalid]').forEach(n=>n.removeAttribute('aria-invalid'))
 if(el){
  el.setAttribute('aria-invalid','true')
  el.setAttribute('aria-describedby','problem')
  el.focus()
 }else if(message)p.scrollIntoView({block:'nearest'})
}
function buttons(label,left=''){
 return '<div class="dialogActions flex">'+left+'<button type="button" data-close>Cancel</button><button class="primary" type="submit">'+label+'</button></div>'
}
const parseField=v=>/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v.trim())?Number(v):NaN
function freshId(list,prefix){
 let i=list.length+1
 while(list.some(r=>r.id===prefix+i))i++
 return prefix+i
}
function editor(index,recovered=null,focus='nominal'){
 const adding=index<0,list=current().dimensions
 const usedIds=adding?[...list,...work.versions.flatMap(v=>v.record.dimensions),...work.past.flatMap(h=>h.record.dimensions)]:[]
 const r=adding?{id:freshId([...new Set(usedIds.map(o=>o.id))].map(id=>({id})),'d'),name:'',nominal:'',lower:0,upper:0,direction:1,unit:'mm'}:list[index]
 const d=recovered||{...r,index,position:adding?list.length:index}
 let direction=d.direction,unit=d.unit
 const value=k=>recovered||d[k]===''?d[k]:fmt(micro(d[k],unit),unit)
 const num=(key,label)=>'<label class="field"><span>'+label+' <small class="rowUnit">'+unit+'</small></span><span class="number"><input type="text" id="in-'+key+'" inputmode="decimal" value="'+esc(value(key))+'" autocomplete="off" spellcheck="false" aria-label="'+label+'">'+(key==='nominal'?'':'<button type="button" data-sign="'+key+'" aria-label="Change sign of '+label+'">±</button>')+'</span></label>'
 const position='<label class="field position"><span>Position</span><select id="position">'+Array.from({length:list.length+(adding?1:0)},(_,i)=>'<option value="'+i+'" '+(i===d.position?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label>'
 const deletion=adding?'':'<button type="button" id="remove" class="danger" aria-label="Delete dimension">'+icon('trash')+'<span class="wide">Delete</span></button>'
 show(adding?'Add dimension':'Edit dimension',
  '<form id="editForm" novalidate><div class="body editBody">'+
  '<div class="identifiers">'+textField('in-name','Part name',d.name)+textField('in-id','Part ID',d.id,adding?'':'readonly')+position+'</div>'+
  '<div class="pickers flex"><div class="switch flex" id="direction" role="group" aria-label="Direction">'+
   '<button type="button" data-dir="1" aria-pressed="'+(direction===1)+'">+ Add</button><button type="button" data-dir="-1" aria-pressed="'+(direction===-1)+'">− Subtract</button></div>'+
   unitPicker('rowUnit',unit)+'</div>'+
  '<div class="nums">'+num('nominal','Nominal')+num('lower','Lower')+num('upper','Upper')+'</div>'+
  errorBox+'<div id="preview" aria-live="polite"></div><div id="draftWarning" class="error" hidden>Draft not saved locally. <button type="button" id="retryDraft">Retry</button></div></div>'+
  buttons(adding?'Add dimension':'Apply changes',deletion)+'</form>',adding?'#in-name':'#in-'+focus)
 modal.dataset.editing='true'
 const form=$('#editForm')
 const field=k=>$('#in-'+k)
 function readDraft(){
  return Object.fromEntries([...['name','id',...keys].map(k=>[k,field(k).value]),['unit',unit],['direction',direction],['index',index],['position',+$('#position').value]])
 }
 function candidate(){
  const draft=readDraft()
  const row={id:draft.id,name:draft.name,direction,nominal:0,lower:0,upper:0,unit}
  for(const k of keys)row[k]=parseField(draft[k])
  const data=clone(current())
  if(!adding)data.dimensions.splice(index,1)
  const duplicate=data.dimensions.some(o=>o.id===row.id)
  const error=duplicate?['id','This part ID is already in use.']:rowProblem(row)
  data.dimensions.splice(draft.position,0,row)
  return {data,row,error}
 }
 function update(save=true){
  if(save){work.draft=readDraft();persist()}
  problem('')
  const {data,row}=candidate(),g=analyze(current()),u=work.unit
  const issue=rowProblem({...row,id:'id',name:'label'})
  if(issue){
   $('#preview').innerHTML='<p class="hint">'+(field(issue[0])?.value===''?'Enter '+issue[0]+' to preview the gap.':issue[1])+'</p>'
   return
  }
  const next=analyze(data)
  $('#preview').innerHTML='<div class="flex line"><strong>Gap · '+u+'</strong>'+status(next)+'</div>'+stats(next,u)+
   (!g.empty?'<div class="delta">'+['min','nominal','max'].map(k=>'<span>'+signed(next[k]-g[k],u)+'</span>').join('')+'</div>':'')
 }
 function pick(buttons,chosen){
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===chosen))
 }
 $('#direction').onclick=e=>{
  if(!e.target.dataset.dir)return
  direction=Number(e.target.dataset.dir)
  pick($('#direction').querySelectorAll('button'),e.target)
  update()
 }
 $('#rowUnit').onclick=e=>{
  const next=e.target.dataset.unit
  if(!next||unit===next)return
  const converted={}
  for(const key of keys){
   if(!field(key).value.trim())continue
   const x=parseField(field(key).value)
   if(!precise(x,unit))return problem('Enter '+key+' in whole µm before converting.',field(key))
   converted[key]=fmt(micro(x,unit),next)
  }
  for(const key in converted)field(key).value=converted[key]
  unit=next
  document.querySelectorAll('.rowUnit').forEach(el=>el.textContent=unit)
  pick($('#rowUnit').querySelectorAll('button'),e.target)
  update()
 }
 form.querySelectorAll('[data-sign]').forEach(b=>b.onclick=()=>{
  const el=field(b.dataset.sign)
  const v=el.value.trim()
  el.value=v.startsWith('-')?v.slice(1):'-'+v.replace(/^\+/,'')
  el.focus()
  update()
 })
 for(const key of keys){
  const el=field(key)
  el.onkeydown=e=>{
   if(!['ArrowUp','ArrowDown'].includes(e.key))return
   const x=parseField(el.value)
   if(!precise(x,unit))return
   e.preventDefault()
   el.value=fmt(micro(x,unit)+(e.key==='ArrowUp'?1:-1),unit)
   update()
  }
  el.onfocus=()=>el.select()
 }
 form.oninput=()=>update()
 $('#retryDraft').onclick=()=>persist()
 function finish(data,action,focusId){
  delete modal.dataset.editing
  work.draft=null
  closeDialog()
  const changed=commit(data,action,focusId)
  reveal(focusId)
  if(changed){
   const g=analyze(data)
   announce(g.empty?'No dimensions':g.status+' · '+fmt(g.min,work.unit)+' to '+fmt(g.max,work.unit)+' '+work.unit)
  }
 }
 if(!adding)$('#remove').onclick=()=>{
  const data=clone(current())
  data.dimensions.splice(index,1)
  finish(data,'delete '+r.name,r.id)
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const {data,row,error}=candidate()
  if(error){if($('#preview .hint'))$('#preview').replaceChildren();return problem(error[1],field(error[0]))}
  finish(data,(adding?'add ':'edit ')+row.name,row.id)
 }
 if(!adding){field(focus).select();field(focus).scrollIntoView({block:'nearest'})}
 update(false)
 showStorage()
}
function assemblyForm(isNew){
 const data=current()
 show(isNew?'New assembly':'Edit assembly',
  '<form id="assemblyForm"><div class="body">'+textField('assemblyName','Assembly name',isNew?'':data.name)+
   textField('assemblyId','Assembly ID',isNew?freshId(listFiles().map(f=>f.entry.current),'assembly-'):data.id,isNew?'':'readonly')+
   errorBox+'</div>'+buttons(isNew?'Create':'Apply changes')+'</form>','#assemblyName')
 $('#assemblyForm').onsubmit=e=>{
  e.preventDefault()
  const name=$('#assemblyName').value,id=$('#assemblyId').value
  if(!validText(name))return problem('Enter the assembly name.',$('#assemblyName'))
  if(!validText(id))return problem('Enter a text ID.',$('#assemblyId'))
  closeDialog()
  if(isNew){
   selectWork(newWork({id,name,dimensions:[]}))
   $('#add').focus()
  }else commit({...data,name},'rename assembly')
 }
}
$('#rename').onclick=()=>assemblyForm(false)
function openFiles(){
 const files=listFiles()
 show('Assembly files','<div class="body"><div class="fileActions flex"><button class="primary" id="create">'+icon('plus')+'New assembly</button><button class="outline" id="import">'+icon('up')+'Import JSON</button></div>'+
 '<input type="file" accept=".json,application/json" id="jsonFile" hidden>'+errorBox+
 '<h3>On this device</h3>'+files.map(({entry,key},i)=>{
  const a=entry.current
  return '<button class="item flex" data-file="'+i+'">'+icon('document')+'<span><strong>'+esc(a.name)+'</strong><small>'+esc(a.id)+' · '+a.dimensions.length+' dimensions · '+new Date(entry.updated).toLocaleString()+'</small></span>'+(key===ref?'Current':icon('right'))+'</button>'
 }).join('')+'</div>','#create')
 function ready(){
  if(!dirty||persist())return true
  problem('Local save failed. Download the open file before switching, or free storage and retry.')
  return false
 }
 modal.querySelectorAll('[data-file]').forEach(el=>el.onclick=()=>{
  const {entry,key}=files[+el.dataset.file]
  if(key===ref)return closeDialog()
  if(!ready())return
  closeDialog()
  selectWork(entry,key)
  if(work.draft)editor(work.draft.index,work.draft)
 })
 $('#create').onclick=()=>{if(ready())assemblyForm(true)}
 const input=$('#jsonFile')
 $('#import').onclick=()=>{if(ready()){problem('');input.click()}}
 input.onchange=async()=>{
  if(!input.files[0])return
  try{
   const raw=await input.files[0].text()
   if(!input.isConnected)return
   const data=JSON.parse(raw.replace(/^\uFEFF/,''))
   const next=data?.format==='stackline-1'?openArchive(data):newWork(assembly(data),'Imported')
   closeDialog()
   selectWork(next)
   announce('Opened '+next.current.name)
  }catch(error){
   problem(error instanceof SyntaxError?'Invalid JSON. Select an assembly or backup file.':error.message)
  }finally{input.value=''}
 }
}
$('#files').onclick=openFiles
function openArchive(obj){
 const next=newWork(assembly(obj.current))
 for(const group of ['versions','past','future']){
  if(!Array.isArray(obj[group]))throw Error('The backup is missing '+group+'.')
  next[group]=obj[group].map(x=>{
   const record=assembly(x.record)
   if(record.id!==next.current.id)throw Error('A backup version belongs to another assembly.')
   return group==='versions'?{name:String(x.name),record,at:Number(x.at)}:{record,action:String(x.action),target:x.target}
  })
 }
 next.unit=obj.unit===UM?UM:'mm'
 next.ranked=!!obj.ranked
 return next
}
function download(kind){
 const a=current()
 const asCSV=kind==='csv'
 const data=asCSV?csv(a):JSON.stringify(kind==='archive'?{format:'stackline-1',...work}:a,null,2)
 const url=URL.createObjectURL(new Blob([data],{type:asCSV?'text/csv;charset=utf-8':'application/json'}))
 const link=document.createElement('a')
 link.href=url
 link.download=a.id.replace(/[/\\:*?"<>|]/g,'-')+(asCSV?'.csv':kind==='archive'?'.stackline.json':'.json')
 link.click()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
 if(modal.open)closeDialog()
}
$('#export').onclick=()=>{
 const a=current()
 const items=[
  ['json','document','Assembly JSON','Editable drawing with original IDs and units.'],
  ['csv','sheet','Spreadsheet CSV','Dimensions, contributions and gap limits in mm.'],
  ['archive','box','Assembly backup','JSON with all versions and undo history.']
 ]
 show('Export','<div class="body"><p class="intro">'+esc(a.name)+' · '+a.dimensions.length+' dimensions</p>'+
  items.map(([key,glyph,title,hint])=>'<button class="item flex" data-format="'+key+'" '+(key==='csv'&&!a.dimensions.length?'disabled':'')+'>'+icon(glyph)+'<span><strong>'+title+'</strong><small>'+hint+'</small></span>'+icon('down')+'</button>').join('')+'</div>','[data-format=json]')
 modal.querySelectorAll('[data-format]').forEach(el=>el.onclick=()=>download(el.dataset.format))
}
function saveVersion(){
 const versions=work.versions
 let number=versions.length+1
 while(versions.some(v=>v.name==='Version '+number))number++
 show('Save version','<form id="saveVersion"><div class="body">'+
  textField('versionName','Version name','Version '+number)+errorBox+
  '<p class="intro">Keep a copy of '+esc(current().name)+' on this device for comparison or restore.</p></div>'+
  buttons('Save version')+'</form>','#versionName')
 $('#versionName').select()
 $('#saveVersion').onsubmit=e=>{
  e.preventDefault()
  const name=$('#versionName').value.trim()
  if(!name)return problem('Enter a version name.',$('#versionName'))
  if(versions.some(v=>v.name===name))return problem('Choose a different version name.',$('#versionName'))
  versions.push({name,record:clone(current()),at:Date.now()})
  if(!persist()){versions.pop();return problem('Local save failed. Free storage and retry.')}
  closeDialog()
  announce('Saved “'+name+'” locally')
 }
}
$('#save').onclick=saveVersion
function rowText(row){
 if(!row)return '—'
 const u=row.unit
 return (row.direction>0?'+ ':'− ')+fmt(micro(row.nominal,u),u)+' ('+signed(micro(row.lower,u),u)+', '+signed(micro(row.upper,u),u)+') '+u
}
function compare(){
 const v=work.versions
 if(!v.length){
  show('Compare versions','<div class="body"><p>Save the current assembly, then make changes to compare the gap.</p><button class="primary" id="firstVersion">Save version</button></div>','#firstVersion')
  $('#firstVersion').onclick=saveVersion
  return
 }
 const options=(id,title,selected)=>'<label class="field"><span>'+title+'</span><select id="'+id+'">'+[...v,{name:'Current edits'}].map(({name},i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+esc(name)+'</option>').reverse().join('')+'</select></label>'
 show('Compare versions','<div class="body"><div class="pair">'+options('base','Baseline',v.length-1)+options('revision','Compare with',v.length)+'</div><div id="comparison"></div></div><div class="dialogActions flex"><button class="outline" id="restore">Restore baseline</button><button data-close class="primary">Done</button></div>','#base',true)
 const record=el=>v[+$(el).value]?.record||current()
 function update(){
  const a=record('#base'),b=record('#revision')
  const x=analyze(a),y=analyze(b),u=work.unit
  const left=new Map(a.dimensions.map((r,i)=>[r.id,{r,i}]))
  const right=new Map(b.dimensions.map((r,i)=>[r.id,{r,i}]))
  let changes=''
  if(a.name!==b.name)changes+='<p>Assembly name · '+esc(a.name)+' → '+esc(b.name)+'</p>'
  for(const id of new Set([...left.keys(),...right.keys()])){
   const l=left.get(id),r=right.get(id)
   if(JSON.stringify(l)===JSON.stringify(r))continue
   function details(entry){
    if(!entry)return '<span>—</span>'
    return '<span><small>#'+(entry.i+1)+' '+esc(entry.r.name)+'</small>'+rowText(entry.r)+'</span>'
   }
   changes+='<div class="diff"><strong>'+esc(id)+'</strong> · '+(!l?'Added':!r?'Removed':'Changed')+'<div class="pair">'+details(l)+details(r)+'</div></div>'
  }
  $('#comparison').innerHTML='<div class="pair statuses">'+status(x)+status(y)+'</div>'+
   '<table><thead><tr><th>Gap · '+u+'</th><th>Base</th><th>Other</th><th>Δ</th></tr></thead><tbody>'+
   [['min','Minimum'],['nominal','Nominal'],['max','Maximum'],['total','Span']].map(([k,label])=>'<tr><th>'+label+'</th><td>'+(x.empty?'—':fmt(x[k],u))+'</td><td>'+(y.empty?'—':fmt(y[k],u))+'</td><td>'+(x.empty||y.empty?'—':signed(y[k]-x[k],u))+'</td></tr>').join('')+
   '</tbody></table><h3>Drawing changes</h3>'+(changes||'<p class="intro">Identical drawings</p>')
  $('#restore').disabled=+$('#base').value===v.length||JSON.stringify(a)===JSON.stringify(current())
 }
 $('#base').onchange=$('#revision').onchange=update
 $('#restore').onclick=()=>{
  const version=v[+$('#base').value]
  closeDialog()
  commit(clone(version.record),'restore '+version.name)
  announce('Restored “'+version.name+'”')
 }
 update()
}
$('#compare').onclick=compare
$('#explain').onclick=()=>{
 show('How it’s calculated','<div class="body guide"><h3>Limit dimensions</h3><p>Enter signed deviations from nominal. Use whole µm or steps of 0.001 mm. Each dimension can reach either limit independently.</p><h3>Worst-case gap</h3><p>For the minimum gap, add the shortest adding parts and subtract the longest subtracting parts. Reverse those choices for the maximum. The nominal gap uses the drawing sizes.</p><p>Positive means clearance. Zero means just touching. Negative means interference. The diamond marks the nominal gap on a scale that includes contact at zero.</p><h3>Contribution</h3><p>Each span is upper minus lower, in µm. Bars are scaled to the largest span. Percentages show the share of the total gap span.</p><h3>Editing</h3><p>Select a dimension to edit it. The preview shows the new limits and signed changes from the current drawing. Arrow keys step by 1 µm. Use Ctrl or ⌘ with Z to undo a change, or Shift + Z to redo.</p></div><div class="dialogActions flex"><button class="primary" data-close>Done</button></div>')
}
start()
