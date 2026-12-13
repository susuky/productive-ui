'use strict'
const sample = {
  "id": "ac-42",
  "name": "Rotor cover",
  "dimensions": [
    {
      "id": "case",
      "name": "Housing depth",
      "direction": 1,
      "nominal": 32.5,
      "lower": -0.025,
      "upper": 0.05,
      "unit": "mm"
    },
    {
      "id": "spindle",
      "name": "Spindle shoulder",
      "direction": -1,
      "nominal": 31.95,
      "lower": -0.04,
      "upper": 0.03,
      "unit": "mm"
    },
    {
      "id": "thrust",
      "name": "Thrust washer",
      "direction": -1,
      "nominal": 400,
      "lower": -10,
      "upper": 25,
      "unit": "µm"
    },
    {
      "id": "spacer",
      "name": "Cover shim",
      "direction": 1,
      "nominal": 50,
      "lower": -5,
      "upper": 5,
      "unit": "µm"
    }
  ]
}

const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const text=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icons={
 folder:'M3 7V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7h18',
 in:'M12 15V3m-5 7 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 out:'M12 15V3m-5 5 5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 pencil:'M4 16 16.5 3.5a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1 1-5Zm10-10 4 4',
 save:'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 18v-8h10v8M8 3v5h7V3',
 compare:'M9 4H3v16h6V4Zm6 0h6v16h-6V4ZM12 2v20',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 16v-5m0-4v.5',
 undo:'M9 5 3 11l6 6M4 11h11a6 6 0 0 1 6 6v2',
 redo:'m15 5 6 6-6 6M20 11H9a6 6 0 0 0-6 6v2',
 plus:'M5 12h14m-7-7v14', close:'M5 5l14 14M19 5 5 19',
 ok:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0m-15 0 3 3 7-7',
 warn:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7v6m0 4v.5',
 more:'M5 12h.15M12 12h.15M19 12h.15',
 file:'M5 3h9l5 5v13H5zM13 3v6h6M8 13h8M8 17h6',
 grid:'M3 4h18v16H3zM3 9h18M3 14h18M9 4v16m6-16v16'
}
function icon(name){return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="${name==='more'?3.5:1.85}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`}
$$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
$('#add').setAttribute('aria-label','Add dimension')
const digits=['nominal','lower','upper'], labels=['Nominal','Lower','Upper']
const microns=(v,u)=>Math.round(v*(u==='mm'?1000:1))
const asUnit=(n,u)=>n/(u==='mm'?1000:1)
const fmt=(n,u)=>asUnit(n,u).toFixed(u==='mm'?3:0)
const signed=(n,u)=>(n>0?'+':'')+fmt(n,u)
const number=i=>String(i+1).padStart(2,'0')
const isText=v=>typeof v==='string'&&v.trim().length>0
function rowIssue(d){
 if(!isText(d?.id))return ['id','Enter a part ID.']
 if(!isText(d.name))return ['name','Enter a part name.']
 if(![1,-1].includes(d.direction))return ['direction','Direction must be 1 or -1.']
 if(!['mm','µm'].includes(d.unit))return ['unit','Choose mm or µm.']
 for(const key of digits){
   const value=d[key],n=microns(value,d.unit)
   if(!Number.isFinite(value))return [key,'Enter a number.']
   if(!Number.isSafeInteger(n))return [key,'Use a smaller value.']
   if(asUnit(n,d.unit)!==value)return [key,d.unit==='mm'?'Use steps of 0.001 mm.':'Use whole µm.']
 }
 if(d.nominal<0)return ['nominal','Nominal must be zero or greater.']
 if(d.lower>d.upper)return ['lower','Lower must be at or below upper.']
 if(d.nominal+d.lower<0)return ['lower','Nominal plus lower must be zero or greater.']
}
function checkAssembly(a){
 if(!isText(a?.id)||!isText(a.name))throw Error('Enter an assembly ID and name.')
 if(!Array.isArray(a.dimensions))throw Error('Include an ordered dimensions array.')
 const ids=new Set()
 a.dimensions.forEach((d,i)=>{
   const problem=rowIssue(d)
   if(problem)throw Error(`Dimension ${i+1} · ${problem[0]} — ${problem[1]}`)
   if(ids.has(d.id))throw Error(`Duplicate part ID “${d.id}” at dimension ${i+1}. Use unique IDs.`)
   ids.add(d.id)
 })
}
function calculate(a){
 let nominal=0, min=0, max=0
 const items=a.dimensions.map((d,i)=>{
  const [n,lo,hi]=digits.map(k=>microns(d[k],d.unit))
  const low=n+lo,high=n+hi
  const left=d.direction===1?low:-high, right=d.direction===1?high:-low
  nominal+=d.direction*n;min+=left;max+=right
  return {d,i,low,high,left,right,span:hi-lo}
 })
 return {nominal,min,max,span:max-min,items}
}
function status(g){
 if(g.min>0)return 'Clearance'
 if(g.max<0)return 'Interference'
 if(g.min===0&&g.max===0)return 'Just touching'
 if(g.min===0)return 'Contact possible'
 if(g.max===0)return 'Interference or contact'
 return 'Interference possible'
}
function parseValue(raw){
 const s=raw.trim().replace('−','-')
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)?Number(s):NaN
}
const clone=structuredClone
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function makeProject(a){
 return {work:clone(a),undo:[],redo:[],versions:[{name:'Original',assembly:clone(a)}],unit:'mm',draft:{}}
}
const key='gapline.projects.v1'
let book={current:0,items:[makeProject(sample)]}
let stored=true
try{
 const raw=localStorage.getItem(key)
 if(raw)book=JSON.parse(raw)
}catch{stored=false}
const project=()=>book.items[book.current]
const work=()=>project().work
function savedState(){
 const dirty=Object.keys(project().draft).length
 $('#saved').innerHTML=stored?icon('ok')+(dirty?'Draft saved locally':'Saved locally'):icon('warn')+'Not saved'
 $('#failure').hidden=stored
 if(!stored){
   $('#failure').innerHTML='Browser storage unavailable. Export JSON to keep this assembly. <button id="retry">Retry save</button>'
   $('#retry').onclick=()=>{if(persist())notify('Saved on this device')}
 }
}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(book));stored=true}catch{stored=false}
 savedState()
 return stored
}
let hideMessage
function notify(message){
 clearTimeout(hideMessage)
 $('#notice').textContent=message;$('#notice').hidden=false
 hideMessage=setTimeout(()=>$('#notice').hidden=true,2400)
}
function change(next,description,full=true){
 const p=project()
 if(!equal(p.work,next)){
  p.undo.push({assembly:p.work,description})
  p.redo=[];p.work=next
 }
 p.draft={}
 persist()
 if(full)render()
 else update()
}
function draftState(){
 const a=clone(work()),problems=[]
 a.dimensions.forEach((row,i)=>{
   for(const k of digits)if(project().draft[i]?.[k]!==undefined)row[k]=parseValue(project().draft[i][k])
   const issue=rowIssue(row)
   if(issue)problems.push({index:i,field:issue[0],message:issue[1]})
 })
 return {a,problems}
}
function clearDraft(){
 project().draft={}
 persist();render();notify('Restored saved dimensions')
}
function commitPending(){
 if(!Object.keys(project().draft).length)return
 const {a,problems}=draftState()
 if(problems.length){persist();return}
 const entries=Object.entries(project().draft)
 const [i,edits]=entries[0]
 const description=entries.length>1||Object.keys(edits).length>1?'dimension edits':a.dimensions[i].name+' '+Object.keys(edits)[0]
 change(a,description,false)
}
function canUse(){
 commitPending()
 const bad=$('input[aria-invalid="true"]')
 if(!bad)return true
 bad.focus();bad.scrollIntoView({block:'center'})
 return false
}
function inHistory(which){
 const p=project()
 if(Object.keys(p.draft).length){clearDraft();return}
 const source=p[which],step=source.pop()
 if(!step)return
 p[which==='undo'?'redo':'undo'].push({assembly:p.work,description:step.description})
 p.work=step.assembly
 persist();render()
 notify((which==='undo'?'Undid ':'Redid ')+step.description)
 if($('#'+which).disabled){
  const next=which==='undo'?'redo':'undo'
  const target=$('#quick').hidden?$('#'+next):$('#quick'+(which==='undo'?'Redo':'Undo'))
  target.focus({preventScroll:true})
 }
}
$('#undo').onclick=()=>inHistory('undo')
$('#redo').onclick=()=>inHistory('redo')
document.addEventListener('keydown',e=>{
 if($('#modal').open||e.isComposing||e.target.matches('input,textarea,select')||!(e.ctrlKey||e.metaKey))return
 const k=e.key.toLowerCase()
 if(k==='z'||k==='y'){
  e.preventDefault();inHistory(k==='y'||e.shiftKey?'redo':'undo')
 }
})
function dimHTML(d,i){
 const id=number(i),name=text(d.name),part=text(d.id)
 return `<div class="grid row" data-index="${i}" role="group" aria-label="${name} · ${part}">
  <div class="part"><span class="tag">${id}</span><button class="flat" data-action="edit" title="Edit ${name}">${name}<small>${part}</small></button></div>
  <div class="sign" role="group" aria-label="Direction of ${name}"><button class="plus" title="Add" aria-label="Add ${name}" data-action="plus" aria-pressed="${d.direction===1}">+</button><button title="Subtract" aria-label="Subtract ${name}" data-action="minus" aria-pressed="${d.direction===-1}">−</button></div>
  <div class="numbers">${digits.map((k,j)=>`<label><span>${labels[j]}</span><input aria-label="${name} · ${part} · ${labels[j]} (${d.unit})" inputmode="${j?'text':'decimal'}" autocomplete="off" name="${k}" value="${text(project().draft[i]?.[k]??d[k])}"></label>`).join('')}</div>
  <select class="unit" aria-label="Unit for ${name} · ${part}">${unitOptions(d.unit)}</select>
  <span class="limits" title="Actual limits in ${d.unit}"></span>
  <button class="flat square more" aria-label="Options for ${name} · ${part}" title="Edit, move, duplicate or delete" data-action="more">${icon('more')}</button><div class="inlineIssue" hidden id="issue${i}"></div>
 </div>`
}
function unitOptions(u){return ['mm','µm'].map(x=>`<option ${u===x?'selected':''}>${x}</option>`).join('')}
function render(){
 const a=work()
 $('#name').textContent=a.name
 $('#code').textContent=a.id
 document.title=a.name+' · Gapline'
 $('#count').textContent=a.dimensions.length
 $('#rows').innerHTML=a.dimensions.map(dimHTML).join('')||'<p class="empty">Add the first dimension to calculate a gap.</p>'
 savedState()
 update()
}
function actionTitle(which,name){
 const btn=$('#'+which)
 const pending=Object.keys(project().draft).length>0
 const last=project()[which].at(-1)
 btn.disabled=pending?which==='redo':!last
 btn.title=name+(pending&&which==='undo'?' draft':last?' '+last.description:'')
 btn.setAttribute('aria-label',btn.title)
}
function update(){
 const {a,problems}=draftState(),issue=problems[0]
 $$('.row input[aria-invalid]').forEach(el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')})
 $$('.inlineIssue').forEach(e=>e.hidden=true)
 $('#problem').hidden=!issue
 if(issue){
  for(const e of problems){
   const field=$('.row[data-index="'+e.index+'"] input[name="'+e.field+'"]')
   field.setAttribute('aria-invalid','true')
   const inline=$('#issue'+e.index)
   inline.textContent=e.message;inline.hidden=false
   field.setAttribute('aria-describedby',inline.id)
  }
  $('#problem').innerHTML=`${text(a.dimensions[issue.index].name)} · ${issue.field} — ${issue.message} <button id="discard">Discard draft</button>`
  $('#discard').onclick=clearDraft
 }
 actionTitle('undo','Undo');actionTitle('redo','Redo')
 const g=calculate(a)
 $$('.row .limits').forEach((el,i)=>{
  const {low,high,d}=g.items[i]
  el.textContent=problems.some(e=>e.index===i)?'—':`${asUnit(low,d.unit)} – ${asUnit(high,d.unit)}`
 })
 paint(issue||!a.dimensions.length?null:g,issue?'Correct the marked dimension':'Add a dimension')
}
function focusPart(i,selector='input',scroll=false){
 const el=$('.row[data-index="'+i+'"] '+selector)
 if(el){el.focus({preventScroll:true});if(scroll)el.scrollIntoView({block:'center'})}
 else $('#add').focus({preventScroll:true})
}
$('#rows').addEventListener('input',e=>{
 const t=e.target
 if(!t.matches('input')||e.isComposing)return
 const i=t.closest('.row').dataset.index
 const draft=project().draft
 draft[i]??={};draft[i][t.name]=t.value
 update()
})
$('#rows').addEventListener('change',e=>{
 const t=e.target,i=Number(t.closest('.row').dataset.index),a=clone(work()),d=a.dimensions[i]
 if(t.matches('select')){
  const unit=t.value;t.value=d.unit
  if(!canUse())return
  digits.forEach(k=>d[k]=asUnit(microns(d[k],d.unit),unit))
  d.unit=unit
  change(a,d.name+' unit');focusPart(i,'select')
 }else if(t.matches('input')){
  commitPending()
 }
})
$('#rows').addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn||!canUse())return
 const i=Number(btn.closest('.row').dataset.index),a=clone(work()),d=a.dimensions[i],op=btn.dataset.action
 if(op==='plus'||op==='minus'){
  d.direction=op==='plus'?1:-1
  change(a,d.name+' direction');focusPart(i,'[data-action="'+op+'"]')
 }else if(op==='more')options(i)
 else partForm(i)
})
$('#rows').addEventListener('keydown',e=>{
 if(e.target.matches('input')&&!e.isComposing&&e.key==='Enter'){e.preventDefault();e.target.blur()}
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)commitPending()
})


let currentGap
function paint(g,reason){
 currentGap=g
 const u=project().unit
 const quick=$('#returnGap')
 quick.innerHTML=g?'<span>Gap ('+u+')</span> <strong>'+fmt(g.min,u)+' to '+fmt(g.max,u)+'</strong>':text(reason)
 quick.classList.toggle('warning',!!g&&g.min<=0)
 for(const k of ['Undo','Redo']){
   const twin=$('#quick'+k),btn=$('#'+k.toLowerCase())
   twin.disabled=btn.disabled;twin.title=btn.title;twin.setAttribute('aria-label',btn.title)
 }
 $$('[data-unit]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.unit===u))
 $('#spanUnit').textContent='Span ('+u+')'
$('#scale').style.visibility=g?'visible':'hidden'
 $('#readings').classList.toggle('wideValues',!!g&&['min','nominal','max'].some(k=>fmt(g[k],u).length>8))
 if(!g&&$('#drivers .driver'))$('#drivers').style.minHeight=$('#drivers').offsetHeight+'px'
 if(g)$('#drivers').style.minHeight=''
 const values=['min','nominal','max']
 $('#readings').innerHTML=values.map((field,i)=>{
  const value=g?fmt(g[field],u):'—'
  return `<div><small>${['Minimum','Nominal','Maximum'][i]}</small><b class="${value.length>6?'small':''} ${g&&g[field]<=0?'unsafe':''}">${value}</b></div>`
 }).join('')
 if(!g){
  $('#drivers').innerHTML='<p class="empty">'+reason+'</p>'
  $('#verdict').textContent=reason
  return
 }
 const safe=g.min>0
 $('#verdict').innerHTML=`<b class="${safe?'':'warn'}">${icon(safe?'ok':'warn')}${status(g)}</b><span>Total span <strong>${fmt(g.span,u)} ${u}</strong></span>`
 const list=[...g.items].sort((a,b)=>b.span-a.span)
 const peak=list[0].span
 $('#drivers').innerHTML=list.map(({d,i,span})=>`<button class="flat driver" data-row="${i}" title="${text(d.id)} · ${g.span?(span/g.span*100).toFixed(1):'0'}% of total span"><span class="tag">${number(i)}</span> <span>${text(d.name)}</span> <b>${fmt(span,u)}</b><span class="strip"><i style="width:${peak?span/peak*100:0}%"></i></span></button>`).join('')
 drawScale()
}
function drawScale(){
 const g=currentGap,box=$('#scale')
 if(!g||!box.clientWidth)return
 const u=project().unit
 const start=Math.min(g.min,0,g.nominal),end=Math.max(g.max,0,g.nominal)
 const extent=end-start||10,pad=extent*.098
 const left=start-pad,right=end+pad
 const pos=x=>((x-left)/(right-left))*100
 const region=(x,y,type)=>y>x?`<i class="range ${type}" style="left:${pos(x)}%;width:${pos(y)-pos(x)}%"></i>`:''
 const point=(x,type)=>`<i class="${type}" style="left:${pos(x)}%"></i>`
 const size=parseFloat(getComputedStyle(document.body).fontSize)*.85
 const raw=Math.max(1,(right-left)*Math.max(4,fmt(extent,u).length)*size*.96/box.clientWidth)
 const pow=10**Math.floor(Math.log10(raw))
 const step=[1,2,5,10].map(x=>x*pow).find(x=>x>=raw)
 const minor=step/5
 let ticks=''
 for(let k=Math.ceil(left/minor);k<=Math.floor(right/minor);k++){
  const n=Math.round(k/5)*step,pct=pos(k*minor)
  const label=String(asUnit(n,u))
  const margin=label.length*size*.34/box.clientWidth*100
  ticks+=`<i class="${k%5?'':'major'}" style="left:${pct}%"></i>`
  if(k%5===0&&(k===0||pct>=margin&&pct<=100-margin))ticks+=`<span class="${k===0?'touch':''}" style="left:${pct}%">${label}</span>`
 }
 box.innerHTML=`<div class="track"><i class="neg" style="left:0;width:${pos(0)}%"></i>
  ${region(g.min,Math.min(g.max,0),'interference')}${region(Math.max(g.min,0),g.max,'')}
  ${point(g.min,'end')}${point(g.max,'end')}${point(0,'zero')}${point(g.nominal,'pin')}</div>
  <div class="ticks">${ticks}</div>`
}
function pinReadout(){
 $('#quick').hidden=$('#readings').getBoundingClientRect().bottom>0
}
document.addEventListener('scroll',pinReadout,{passive:true})
$('#returnGap').onclick=()=>{$('.result').scrollIntoView({block:'start'});$('#formula').focus({preventScroll:true})}
$('#quickUndo').onclick=()=>inHistory('undo')
$('#quickRedo').onclick=()=>inHistory('redo')
const observer=new ResizeObserver(()=>{
 document.body.classList.toggle('expanded',parseFloat(getComputedStyle(document.body).fontSize)>22)
 drawScale();pinReadout()
})
observer.observe($('#scale'));observer.observe(document.body)
$('#drivers').onclick=e=>{
 const b=e.target.closest('button')
 if(b)focusPart(b.dataset.row,'input',true)
}
$$('[data-unit]').forEach(b=>b.onclick=()=>{project().unit=b.dataset.unit;persist();update()})

const modal=$('#modal')
document.addEventListener('input',()=>$('#notice').hidden=true)
function popup(title,body,actions='',wide=false){
 $('#notice').hidden=true
 modal.className=wide?'wide':''
 modal.innerHTML=`<div class="line dialogHead"><h2 id="dialogTitle">${text(title)}</h2><button class="flat square" id="close" aria-label="Close">${icon('close')}</button></div><form novalidate><div class="body">${body}<div class="error" role="alert" hidden></div></div>${actions?`<div class="actions">${actions}</div>`:''}</form>`
 $('#close').onclick=()=>modal.close()
 $('dialog form').onsubmit=e=>e.preventDefault()
 $$('dialog [data-close]').forEach(b=>b.onclick=()=>modal.close())
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 const first=$('dialog [autofocus]')||$('dialog .body button,dialog .body input,dialog .body select')||$('#close')
 first.focus({preventScroll:true})
 if(first.matches('input[type=text]'))first.select()
}
function controls(label){return `<button type="button" data-close>Cancel</button><button class="primary" type="submit">${label}</button>`}
function onSave(fn){
 $('dialog form').onsubmit=e=>{
  e.preventDefault()
  try{fn(Object.fromEntries(new FormData(e.target)))}catch(err){formError(err.message)}
 }
}
function formError(message,field){
 const slot=$('dialog .error')
 slot.hidden=false;slot.textContent=message
 slot.scrollIntoView({block:'nearest'})
 if(field){
  const el=$('dialog [name="'+field+'"]')
  el.focus()
  el.setAttribute('aria-invalid','true')
  el.oninput=()=>el.removeAttribute('aria-invalid')
 }
}
function field(name,label,value='',attrs=''){
 return `<label>${label}<input type="text" name="${name}" autocomplete="off" value="${text(value)}" ${attrs}></label>`
}
function option(id,symbol,name,detail,active=false){
 return `<button type="button" class="option ${active?'active':''}" id="${id}">${icon(symbol)}<span>${text(name)}<small>${text(detail)}</small></span></button>`
}
function uniqueId(base,rows){
 let i=1
 while(rows.some(r=>r.id===base+'-'+i))i++
 return base+'-'+i
}
function partForm(index=null,duplicate=false){
 const a=clone(work()),parts=a.dimensions,existing=index!==null&&!duplicate
 const source=parts[index]||{name:'',nominal:0,lower:0,upper:0,unit:project().unit,direction:1}
 const id=existing?source.id:uniqueId('part',parts)
 const label=existing?'Edit dimension':duplicate?'Duplicate dimension':'Add dimension'
 popup(label,`${field('name','Part name',source.name,'autofocus')}
 ${field('id','Part ID',id,existing?'readonly':'')}
 <div class="split"><label>Direction<select name="direction"><option value="1">+ Add</option><option value="-1" ${source.direction===-1?'selected':''}>− Subtract</option></select></label><label>Unit<select name="unit">${unitOptions(source.unit)}</select></label></div>
 <div class="form3">${digits.map((k,j)=>field(k,labels[j],source[k],j?'':'inputmode="decimal"')).join('')}</div>
 <p class="muted">Lower and upper are signed deviations from nominal. Enter whole µm or steps of 0.001 mm.</p>`,controls(existing?'Apply changes':'Add dimension'))
 const form=$('dialog form'),fields=form.elements
 let currentUnit=source.unit
 fields.unit.onchange=()=>{
  const values=digits.map(k=>parseValue(fields[k].value))
  const bad=values.findIndex(v=>!Number.isFinite(v)||asUnit(microns(v,currentUnit),currentUnit)!==v)
  if(bad>=0){
    fields.unit.value=currentUnit
    formError('Enter valid values in '+currentUnit+' before switching units.',digits[bad]);return
  }
  digits.forEach((k,i)=>fields[k].value=asUnit(microns(values[i],currentUnit),fields.unit.value))
  currentUnit=fields.unit.value
 }
 onSave(data=>{
  const d={...source,id:data.id,name:data.name,unit:data.unit,direction:Number(data.direction)}
  digits.forEach(k=>d[k]=parseValue(data[k]))
  const problem=rowIssue(d)
  if(problem)return formError(problem[1],problem[0])
  if(!existing&&parts.some(row=>row.id===d.id))return formError('This ID is in use. Choose a unique part ID.','id')
  const newIndex=existing?index:duplicate?index+1:parts.length
  parts.splice(newIndex,existing?1:0,d)
  modal.close()
  change(a,(existing?'edit ':'add ')+d.name)
  focusPart(newIndex,'[data-action="edit"]',true)
 })
}
function options(i){
 const a=clone(work()),parts=a.dimensions,d=parts[i]
 popup(d.name,`<p>${text(d.id)} · ${text(d.unit)}</p><div class="split"><button id="editPart">Edit part</button><button id="copyPart">Duplicate</button><button id="moveUp" ${i?'':'disabled'}>Move up</button><button id="moveDown" ${i===parts.length-1?'disabled':''}>Move down</button></div><button id="removePart" class="danger">Delete dimension</button>`)
 $('#editPart').onclick=()=>partForm(i)
 $('#copyPart').onclick=()=>partForm(i,true)
 function move(j){
  parts.splice(i,1);parts.splice(j,0,d)
  modal.close();change(a,'move '+d.name);focusPart(j,'.more',true)
 }
 $('#moveUp').onclick=()=>move(i-1)
 $('#moveDown').onclick=()=>move(i+1)
 $('#removePart').onclick=()=>{
  parts.splice(i,1)
  modal.close();change(a,'delete '+d.name)
  focusPart(Math.min(i,parts.length-1),'.more');notify('Deleted '+d.name+' · Undo available')
 }
}
$('#add').onclick=()=>{if(canUse())partForm()}
$('#formula').onclick=()=>{
 const g=currentGap,u=project().unit
 popup('How the gap is calculated',`<p>Add each nominal length with its direction. For a subtracted part, the longest length gives the smallest gap. All parts can reach either limit independently.</p>
 <p>Positive gaps give clearance. At zero the parts touch. Negative gaps indicate interference. The diamond marks nominal, the orange line marks zero, and the colored band covers all possible gaps.</p>
 <p>Contributors are ranked by upper minus lower in a common unit. The longest bar sets the scale.</p>
 ${g?`<h3>Signed contributions (${u})</h3><div><div class="compareline"><strong>Part</strong><strong>Min</strong><strong>Nominal</strong><strong>Max</strong></div>
 ${g.items.map(({d,i,left,right})=>`<div class="compareline"><strong>${number(i)} ${text(d.name)}</strong><span>${signed(left,u)}</span><span>${signed(d.direction*microns(d.nominal,d.unit),u)}</span><span>${signed(right,u)}</span></div>`).join('')}
 <div class="compareline"><strong>Gap</strong><b>${fmt(g.min,u)}</b><b>${fmt(g.nominal,u)}</b><b>${fmt(g.max,u)}</b></div></div>`:''}`,'',true)
}


function activate(index){
 modal.close();book.current=index;persist();render()
 window.scrollTo(0,0)
 $('#rename').focus({preventScroll:true})
}
function addAssembly(a){
 checkAssembly(a)
 book.items.push(makeProject(a));activate(book.items.length-1)
}
function assemblyForm(create){
 const a=work()
 popup(create?'New assembly':'Edit assembly',field('name','Assembly name',create?'':a.name,'autofocus')+
 field('id','Assembly ID',create?uniqueId('assembly',book.items.map(p=>p.work)):a.id,create?'':'readonly'),controls(create?'Create assembly':'Apply changes'))
 onSave(data=>{
   if(!isText(data.name))return formError('Enter an assembly name.','name')
   if(!isText(data.id))return formError('Enter an assembly ID.','id')
   if(create)addAssembly({...data,dimensions:[]})
   else{modal.close();change({...a,name:data.name},'assembly name')}
 })
}
$('#rename').onclick=()=>{if(canUse())assemblyForm(false)}
$('#projects').onclick=()=>{
 popup('Assemblies',`<button id="newProject" class="primary" type="button">${icon('plus')}New assembly</button>`+
 book.items.map(({work:a,draft},i)=>{
  const g=calculate(a)
  return option('item'+i,i===book.current?'ok':'folder',a.name,`${i===book.current?'Current · ':''}${a.id} · ${a.dimensions.length} dimensions${Object.keys(draft).length?' · Draft':a.dimensions.length?' · '+fmt(g.min,'mm')+' to '+fmt(g.max,'mm')+' mm':''}`,i===book.current)
 }).join(''))
 $('#newProject').onclick=()=>assemblyForm(true)
 book.items.forEach((_,i)=>$('#item'+i).onclick=()=>activate(i))
}
$('#import').onclick=()=>{
 popup('Import assembly',`<p>Open a drawing as a separate assembly. Your current work stays in Assemblies.</p>
 <label>Assembly JSON<input type="file" id="jsonFile" accept=".json,application/json"></label>
 <details><summary>Paste JSON</summary><textarea id="jsonText" aria-label="Assembly JSON text" rows="7" spellcheck="false"></textarea><button class="primary" id="pasteJson" type="button">Import JSON</button></details>`)
 function load(raw){
  let a
  try{a=JSON.parse(raw.replace(/^\uFEFF/,''))}catch{return formError('Invalid JSON. Choose a single assembly file or correct the pasted text.')}
  try{addAssembly(a)}catch(e){formError(e.message)}
 }
 const picker=$('#jsonFile')
 picker.onchange=async()=>{
  const f=picker.files[0]
  if(!f)return
  picker.value=''
  try{const raw=await f.text();if(picker.isConnected&&modal.open)load(raw)}
  catch{formError('Could not read this file. Choose it again or paste the JSON.')}
 }
 $('#pasteJson').onclick=()=>load($('#jsonText').value)
}
function csv(a){
 const head='assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm'
 const cell=v=>typeof v==='string'?'"'+v.replaceAll('"','""')+'"':String(v)
 const g=calculate(a)
 return [head,...g.items.map(({d,span})=>[a.id,a.name,d.id,d.name,d.direction,d.nominal,d.lower,d.upper,d.unit,span/1000,g.nominal/1000,g.min/1000,g.max/1000].map(cell).join(','))].join('\r\n')+'\r\n'
}
function download(file,type,contents){
 const link=document.createElement('a')
 const url=URL.createObjectURL(new Blob([contents],{type:type+';charset=utf-8'}))
 link.href=url;link.download=file;document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),15000)
}
$('#export').onclick=()=>{
 if(!canUse())return
 const a=work(),stem=a.id.replace(/[\\/:*?"<>|]/g,'-')
 popup('Export assembly',`<p>${text(a.name)} · ${text(a.id)} · ${a.dimensions.length} dimensions</p>`+
 option('json','file','Download JSON','Reopen the current assembly with Import on another device.')+
 option('csv','grid','Download CSV','All dimensions, individual spans and gap results in mm.'))
 $('#json').onclick=()=>{download(stem+'.json','application/json',JSON.stringify(a,null,2)+'\n');modal.close()}
 $('#csv').onclick=()=>{download(stem+'.csv','text/csv',csv(a));modal.close()}
}
function gapSummary(a,u){
 if(!a.dimensions.length)return 'No dimensions'
 const g=calculate(a)
 return `${fmt(g.min,u)} to ${fmt(g.max,u)} ${u} · ${status(g)}`
}
function saveVersion(){
 const p=project()
 popup('Save version',`<p>${text(p.work.name)} · ${gapSummary(p.work,p.unit)}</p>`+field('name','Version name','Revision '+p.versions.length,'autofocus'),controls('Save version'))
 onSave(data=>{
  if(!isText(data.name))return formError('Enter a version name.','name')
  if(p.versions.some(x=>x.name===data.name))return formError('Use a new name for this version.','name')
  p.versions.push({name:data.name,assembly:clone(p.work)})
  modal.close()
  if(persist())notify('Saved version “'+data.name+'”')
 })
}
$('#save').onclick=()=>{if(canUse())saveVersion()}
function describePart(d,i){
 if(!d)return 'Absent'
 return `${number(i)} · ${text(d.name)}<br>${d.direction===1?'+ Add':'− Subtract'} ${d.nominal} ${d.unit}<br>Lower ${d.lower} · Upper ${d.upper}`
}
function diff(a,b,u){
 const start=calculate(a),end=calculate(b)
 const row=(key,title)=>{
  const valid=a.dimensions.length&&b.dimensions.length
  return `<div class="compareline"><strong>${title}</strong><span>${a.dimensions.length?fmt(start[key],u):'—'}</span><span>${b.dimensions.length?fmt(end[key],u):'—'}</span><b>${valid?signed(end[key]-start[key],u):'—'}</b></div>`
 }
 const all=new Set([...a.dimensions,...b.dimensions].map(d=>d.id))
 let changes=''
 if(a.name!==b.name)changes+=`<div class="change"><strong>Assembly name</strong><div class="split"><span>${text(a.name)}</span><span>${text(b.name)}</span></div></div>`
 for(const id of all){
  const i=a.dimensions.findIndex(d=>d.id===id),j=b.dimensions.findIndex(d=>d.id===id)
  const x=a.dimensions[i],y=b.dimensions[j]
  if(i===j&&equal(x,y))continue
  changes+=`<div class="change"><strong>${text(id)} · ${!x?'Added':!y?'Removed':equal(x,y)?'Moved':'Changed'}</strong><div class="split"><span>${describePart(x,i)}</span><span>${describePart(y,j)}</span></div></div>`
 }
 return `<div class="compareline"><strong>Gap (${u})</strong><strong>A</strong><strong>B</strong><strong>B − A</strong></div>
 ${row('min','Minimum')}${row('nominal','Nominal')}${row('max','Maximum')}${row('span','Span')}
 <div class="split status"><span>A · ${a.dimensions.length?status(start):'Empty'}</span><span>B · ${b.dimensions.length?status(end):'Empty'}</span></div>
 <h3>Changes from A to B</h3>
 ${changes||'<p>No changes between these versions.</p>'}`
}
$('#compare').onclick=()=>{
 if(!canUse())return
 const p=project(),versions=[...p.versions,{name:'Working copy',assembly:p.work}]
 const picker=(id,title,index)=>`<label>${title}<select id="${id}">${versions.map((v,i)=>`<option value="${i}" ${i===index?'selected':''}>${i===versions.length-1?'':i+' · '}${text(v.name)}</option>`).join('')}</select></label>`
 popup('Compare versions',`<div class="split">${picker('a','Version A',versions.length-2)}${picker('b','Version B',versions.length-1)}</div><div id="delta" aria-live="polite"></div>`,
 '<button id="restoreA" type="button">Restore A</button><button id="restoreB" type="button">Restore B</button><button type="button" data-close class="primary">Done</button>',true)
 function refresh(){
  const a=versions[$('#a').value],b=versions[$('#b').value]
  $('#delta').innerHTML=diff(a.assembly,b.assembly,p.unit)
  for(const [k,v] of [['A',a],['B',b]]){
    const button=$('#restore'+k)
    button.disabled=equal(p.work,v.assembly)
    button.onclick=()=>{
     modal.close();change(clone(v.assembly),'restore '+v.name)
     notify('Restored “'+v.name+'” · Undo available')
    }
  }
 }
 $('#a').onchange=$('#b').onchange=refresh;refresh()
}
render()
commitPending()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})

