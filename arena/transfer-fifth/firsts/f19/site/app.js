'use strict';
const example = {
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
;
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const paths={
  new:"M14 3H5v18h14V8z M14 3v6h5 M9 14h6 M12 11v6",
  open:"M3 18V5h7l2 3h8v3 M3 19l2-8h17l-2 8z",
  in:"M4 14v6h16v-6 M12 3v12 M7 10l5 5 5-5",
  out:"M4 14v6h16v-6 M12 15V3 M7 8l5-5 5 5",
  save:"M4 3h13l4 4v14H3V3z M8 3v6h8V3 M8 21v-8h8v8",
  pencil:"M4 20l1-5L17 3l4 4L9 19z M14 6l4 4",
  compare:"M3 7h17l-4-4 M21 17H4l4 4 M21 7l-1 1 M3 17l1-1",
  undo:"M9 5L3 11l6 6 M4 11h10q7 0 7 8",
  redo:"M15 5l6 6-6 6 M20 11H10q-7 0-7 8",
  plus:"M5 12h14 M12 5v14",
  info:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18 M12 11v5 M12 8h.01",
  close:"M5 5l14 14 M19 5L5 19",
  dots:"M4 12h.1 M12 12h.1 M20 12h.1",
  check:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18 M8 12l3 3 5-6",
  alert:"M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18 M12 8v5 M12 16h.01",
  up:"M12 20V4 M5 11l7-7 7 7",down:"M12 4v16 M5 13l7 7 7-7",
  copy:"M8 8h12v13H8z M4 15H3V3h12v1",
  trash:"M3 6h18 M6 6l1 15h10l1-15 M9 6V3h6v3 M10 10v6 M14 10v6",
  json:"M9 3Q6 3 6 7v2q0 3-3 3 3 0 3 3v2q0 4 3 4 M15 3q3 0 3 4v2q0 3 3 3-3 0-3 3v2q0 4-3 4",
  csv:"M3 4h18v16H3z M3 9h18 M3 14h18 M9 9v11 M15 9v11"
}
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n==='dots'?3.6:1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`
const icon=n=>`<i>${svg(n)}</i>`
all('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon))
const key='gapline.workspace.'+location.pathname.replace(/index\.html$/,'')
const dismiss=()=>$('#toast').hidden=true
for(const evt of ['pointerdown','keydown','input'])document.addEventListener(evt,dismiss,true)
const copy=o=>JSON.parse(JSON.stringify(o)), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const isText=s=>typeof s==='string'&&s.trim().length>0
const mm=n=>(n/1000).toFixed(3), delta=x=>(x>0?'+':'')+mm(x), positive=n=>(n>0?'+':'')+n
const decimal=(v,unit)=>{
  const n=Number(v)
  if(!Number.isFinite(n)||!Number.isSafeInteger(Math.round(n*(unit==='mm'?1000:1)))) return false
  return unit==='mm'?Math.round(n*1000)/1000===n:Number.isInteger(n)
}
const micro=(d,field)=>Math.round(d[field]*(d.unit==='mm'?1000:1))
function errors(d) {
  if(!d||typeof d!=='object') return ['id','Expected a dimension record.']
  if(!isText(d.id)) return ['id','Enter a part ID.']
  if(!isText(d.name)) return ['name','Enter the part name.']
  if(d.direction!==1&&d.direction!==-1) return ['direction','Direction must be 1 or −1.']
  if(!['mm','µm'].includes(d.unit)) return ['unit','Choose mm or µm.']
  for(const f of ['nominal','lower','upper']){
    if(typeof d[f]!=='number'||!Number.isFinite(d[f])) return [f,`Enter a number for ${f}.`]
    if(!decimal(d[f],d.unit)) return [f,d.unit==='mm'?'Use up to 3 decimal places in mm.':'Enter whole micrometres.']
  }
  if(d.nominal<0)return ['nominal','Nominal length must be at least zero.']
  if(d.lower>d.upper)return ['lower','Lower deviation must be ≤ upper deviation.']
  if(micro(d,'nominal')+micro(d,'lower')<0) return ['lower','Nominal + lower must be at least zero.']
}
function checkImport(obj){
  if(!isText(obj?.id)||!isText(obj.name))throw Error('Enter a text ID and name for the assembly.')
  if(!Array.isArray(obj.dimensions))throw Error('Expected a dimensions array.')
  const ids=new Set()
  obj.dimensions.forEach((d,i)=>{
    const failure=errors(d)
    if(failure)throw Error(`Dimension ${i+1}: ${failure[1]}`)
    if(ids.has(d.id))throw Error(`Dimension ${i+1}: duplicate ID “${d.id}”.`)
    ids.add(d.id)
  })
  return obj
}
// Deviations belong to each length. Reverse both limits on subtraction.
function solve(obj) {
  let nominal=0,min=0,max=0
  const parts=obj.dimensions.map((d,index)=>{
    const n=micro(d,'nominal'),lo=micro(d,'lower'),hi=micro(d,'upper')
    nominal+=d.direction*n
    min+=d.direction===1?n+lo:-(n+hi)
    max+=d.direction===1?n+hi:-(n+lo)
    return {d,index,span:hi-lo}
  })
  parts.sort((a,b)=>b.span-a.span)
  return {nominal,min,max,span:max-min,parts}
}
function condition({min,max}){
  if(min>0)return ['Clearance','']
  if(max<0)return ['Interference','bad']
  if(min===0&&max===0)return ['Just touching','risk']
  if(min===0)return ['May touch','risk']
  if(max===0)return ['Interference or contact','bad']
  return ['Possible interference','risk']
}
let state={draft:example,versions:[],undo:[],redo:[]}
let unavailable=false,invalid=false,editing=null,analysis=null
try{
  const stored=localStorage.getItem(key)
  if(stored)state=JSON.parse(stored)
}catch{unavailable=true}
const dialog=$('#dialog')
let timer
function tell(msg){
  clearTimeout(timer)
  $('#toast').textContent=msg
  $('#toast').hidden=false
  timer=setTimeout(()=>$('#toast').hidden=true,3400)
}
function status(){
  $('#saved').textContent=invalid?'Unsaved changes':unavailable?'Local save failed':'Saved locally'
  $('#saved').classList.toggle('warn',invalid||unavailable)
}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(state));unavailable=false}
  catch{unavailable=true}
  status()
  return !unavailable
}
function remember(prev){
  state.undo.push(prev)
  if(state.undo.length>60)state.undo.shift()
  state.redo=[]
}
function replace(next,msg){
  if(!same(state.draft,next)) {
    remember(state.draft)
    state.draft=next
    persist()
  }
  editing=null
  render()
  if(msg)tell(msg)
}
function go(back){
  if(invalid){
    if(editing?.recorded){
      state.draft=state.undo.pop()
      state.redo=editing.previousRedo
      persist()
    }
    editing=null
    render()
    tell('Invalid edits discarded')
    return
  }
  const from=back?state.undo:state.redo,to=back?state.redo:state.undo
  if(!from.length)return
  to.push(state.draft)
  state.draft=from.pop()
  editing=null
  persist()
  render()
  tell(back?'Undone':'Redone')
}
function controls(){
  all('[data-valid]').forEach(e=>e.disabled=invalid||!state.draft.dimensions.length)
  all('[data-clean]').forEach(e=>e.disabled=invalid)
  all('[data-act=undo]').forEach(e=>e.disabled=!invalid&&!state.undo.length)
  $('[data-act=redo]').disabled=invalid||!state.redo.length
  status()
}
function scale(){
  const box=$('.chart')
  if(!box||!analysis)return
  const {nominal,min,max,span}=analysis
  const width=box.clientWidth, small=width<490||innerWidth<=780
  const h=innerWidth<=780?98:154
  const pad=small?26:39,base=Math.round(h*.57),size=small?11:13
  const start=Math.min(min,nominal),end=Math.max(max,nominal)
  const extent=Math.max(1,end-start)
  let left=Math.min(start,0),right=Math.max(end,0)
  if(right-left>extent*5 && end!==start){left=start;right=end}
  if(right===left){left--;right++}
  const domain=right-left
  left-=domain*.06
  right+=domain*.06
  const step=(right-left)/(small?4:6)
  const mag=10**Math.floor(Math.log10(step))
  const major=Math.max(1,([1,2,2.5,5,10].find(k=>k*mag>=step)||10)*mag)
  const x=v=>pad+(v-left)/(right-left)*(width-2*pad)
  const a=x(min),b=x(max),m=x(nominal),z=x(0)
  const ink='#b1c6df',white='#fff',teal='#5ae4cc',coral='#ff987d'
  const line=(x1,y1,x2,y2,color,sw=1,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${sw}" ${extra}/>`
  const label=(xx,yy,t,c=ink,an='middle',sz=size,weight=400)=>`<text fill="${c}" font-size="${sz}" font-weight="${weight}" text-anchor="${an}" x="${xx}" y="${yy}">${t}</text>`
  const tickLabel=v=>Number((v/1000).toFixed(5)).toString().replace('-','−')
  let g=''
  const top=small?16:21
  const topY=base-(small?15:29),bar=small?10:15
  g+=label(pad,top,'Total span',ink,'start',size+1,500)+label(width-pad,top,mm(span)+' mm',white,'end',size+1,600)
  g+=line(pad,base,width-pad,base,'#8da5c2',1.2)
  const tickStart=Math.ceil(left/major*5),tickEnd=Math.floor(right/major*5)
  let prevEnd=-Infinity
  for(let k=0;k<=tickEnd-tickStart;k++){
    const i=tickStart+k,v=i*major/5,u=x(v),big=i%5===0
    g+=line(u,base+3,u,base+(big?13:8),big?'#94aeca':'#718aab')
    if(big){
      const s=tickLabel(v),w=s.length*size*.31
      if(u-w>prevEnd+6&&u-w>1&&u+w<width-1){
        g+=label(u,base+(small?27:33),s,i===0?white:ink)
        prevEnd=u+w
      }
    }
  }
  if(z>=pad&&z<=width-pad){
    g+=line(z,topY-5,z,base+14,'#f5b483',1.5,'stroke-dasharray="3 3"')
    if(Math.abs(z-m)>(small?65:90))g+=label(z,topY-7,'Touch','#ffc48d')
  }
  if(min<0)g+=line(a,base-bar/2,Math.min(b,z),base-bar/2,coral,bar)
  if(max>0)g+=line(Math.max(a,z),base-bar/2,b,base-bar/2,teal,bar)
  for(const v of [min,max])g+=line(x(v),base-bar-4,x(v),base+2,v<0?coral:teal,2.5)
  g+=line(m,topY-4,m,base+4,white,2)
  g+=`<path d="M${m} ${topY+3}l-5-6h10z" fill="white"/>`
  g+=label(m,topY-8,'Nominal',white,m<44?'start':m>width-44?'end':'middle',size,600)
  box.innerHTML=`<svg viewBox="0 0 ${width} ${h}" aria-hidden="true">${g}</svg>`
}
function results(obj){
  analysis=invalid||!obj.dimensions.length?null:solve(obj)
  const result=$('#result'), compact=$('#compact'), drivers=$('#drivers')
  if(!analysis){
    result.innerHTML=`<div class="message"><h2>${invalid?'Check the highlighted dimension':'Start a stack'}</h2><p>${invalid?'Fix the entry or undo to see the gap.':'Add a dimension to calculate the gap.'}</p></div>`
    drivers.innerHTML=`<p>${invalid?'Waiting for a valid entry.':'Individual spans appear here.'}</p>`
    compact.innerHTML=`<span>${invalid?'Check dimensions':'No dimensions'}</span><button data-act="undo" class="icon" aria-label="Undo">${icon('undo')}</button>`
    controls()
    return
  }
  const {min,max,nominal,span,parts}=analysis,[text,css]=condition(analysis)
  const unit='<small>mm</small>'
  result.innerHTML=`<div class="values" aria-live="polite">
  <div class="meterHead"><h2>Nominal gap</h2><span class="state ${css}">${icon(css?'alert':'check')}${text}</span></div>
  <div class="nom" id="nominal">${mm(nominal)} ${unit}</div>
  <div class="limits"><div><span>Minimum</span><strong id="minimum">${mm(min)} ${unit}</strong></div><div><span>Maximum</span><strong id="maximum">${mm(max)} ${unit}</strong></div></div></div><div class="chart"></div>`
  scale()
  compact.innerHTML=`<span><small>Min · mm</small>${mm(min)}</span><span><small>Nominal</small>${mm(nominal)}</span><span><small>Max · mm</small>${mm(max)}</span><button class="icon" data-act="undo" aria-label="Undo edit">${icon('undo')}</button>`
  drivers.innerHTML=parts.map(({d,index,span:s})=>{
    const pct=span?100*s/span:0
    return `<button class="driver ${s===parts[0].span?'top':''}" data-act="jump" data-i="${index}" title="Edit ${esc(d.name)} (${esc(d.id)})">
      <span class="driverTop"><strong>${esc(d.name)}</strong><b>${Number(pct.toFixed(1))}%</b></span>
      <span class="bar"><span style="width:${pct}%"></span></span>
      <span class="driverDetail"><span>${esc(d.id)}</span><span>${mm(s)} mm</span></span></button>`
  }).join('')+`<div class="total"><span>Total span</span><strong>${mm(span)} mm</strong></div>`
  controls()
}
function rowMarkup(d,index){
  const attr=(field,label=field)=>`data-field="${field}" aria-label="${esc(label)} ${index+1}"`
  const option=(v,text,field)=>`<option value="${v}" ${d[field]===v?'selected':''}>${text}</option>`
  return `<div class="row cols" data-index="${index}" role="group" aria-label="Dimension ${index+1}">
    <select class="sign ${d.direction===1?'plus':''}" title="Direction • Add or subtract" ${attr('direction','Direction')}>${option(1,'+','direction')}${option(-1,'−','direction')}</select>
    <label class="part"><input ${attr('name','Part name')} value="${esc(d.name)}" autocomplete="off" spellcheck="false"><small>${esc(d.id)}</small></label>
    ${['nominal','lower','upper'].map(f=>{
      const title=f[0].toUpperCase()+f.slice(1)
      return `<label><span>${title}</span><input ${attr(f,title)} inputmode="${f==='nominal'?'decimal':'text'}" autocomplete="off" spellcheck="false" value="${f==='nominal'?d[f]:positive(d[f])}"></label>`
    }).join('')}
    <select class="unit" ${attr('unit','Unit')}>${['mm','µm'].map(u=>option(u,u,'unit')).join('')}</select>
    <button class="icon" title="Dimension options" aria-label="Options for dimension ${index+1}" data-act="options" data-i="${index}" data-clean>${icon('dots')}</button>
    <div class="error" hidden></div>
  </div>`
}
function render(){
  invalid=false
  const obj=state.draft
  $('#name').textContent=obj.name
  $('#ident').textContent=obj.id
  document.title=`${obj.name} • Gapline`
  $('#count').textContent=obj.dimensions.length
  $('#notice').hidden=true
  $('#rows').innerHTML=obj.dimensions.map(rowMarkup).join('')||`<div class="empty"><p>No dimensions in this assembly.</p><button data-act="import" class="outlined">${icon('in')}Import JSON</button></div>`
  results(obj)
}
function readRows(){
  const next=copy(state.draft)
  let first=null
  for(const row of all('.row')){
    const i=Number(row.dataset.index),d=next.dimensions[i]
    for(const input of row.querySelectorAll('input')){
      const f=input.dataset.field,raw=input.value.trim().replace(/^−/,'-')
      input.removeAttribute('aria-invalid')
      const changedName=editing?.touched.has(i)
      if(f==='name'){if(changedName)d.name=input.value}
      else d[f]=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw)?Number(raw):NaN
    }
    const err=errors(d),note=row.querySelector('.error')
    note.hidden=!err
    if(err){
      row.querySelector(`[data-field=${err[0]}]`)?.setAttribute('aria-invalid','true')
      note.textContent=err[1]
      first??=i
    }
  }
  invalid=first!==null
  $('#notice').hidden=!invalid
  all('.row select').forEach(el=>el.disabled=invalid)
  if(invalid){
    $('#notice').innerHTML=`<span>Check dimension ${first+1}</span><button data-act="undo">Discard edits</button>`
  }else if(!same(next,state.draft)){
    if(!editing.recorded){remember(state.draft);editing.recorded=true}
    state.draft=next
    persist()
  }
  results(state.draft)
}
const rows=$('#rows')
rows.addEventListener('input',e=>{
  if(e.target.tagName!=='INPUT')return
  if(!editing)editing={recorded:false,touched:new Set(),previousRedo:state.redo}
  if(e.target.dataset.field==='name')editing.touched.add(Number(e.target.closest('.row').dataset.index))
  readRows()
})
rows.addEventListener('focusout',e=>{
  if(e.target.tagName!=='INPUT'||invalid)return
  editing=null
  const f=e.target.dataset.field
  if(f!=='name')e.target.value=f==='nominal'?Number(e.target.value.replace('−','-')):positive(Number(e.target.value.replace('−','-')))
})
rows.addEventListener('change',e=>{
  if(e.target.tagName!=='SELECT')return
  const next=copy(state.draft),i=Number(e.target.closest('.row').dataset.index),d=next.dimensions[i]
  if(e.target.dataset.field==='unit'){
    for(const f of ['nominal','lower','upper'])d[f]=micro(d,f)/(e.target.value==='mm'?1000:1)
    d.unit=e.target.value
  }else d.direction=Number(e.target.value)
  replace(next)
  all('.row')[i].querySelector(`[data-field=${e.target.dataset.field}]`).focus({preventScroll:true})
})
function focusRow(i,field='nominal'){
  const row=all('.row')[i]
  row.scrollIntoView({block:'nearest'})
  const input=row.querySelector(`[data-field="${field}"]`)
  input.focus({preventScroll:true})
  input.select()
}
function freshId(dims){
  let n=dims.length+1
  while(dims.some(d=>d.id==='d'+n))n++
  return 'd'+n
}
function blankRow(dims){
  return {id:freshId(dims),name:'Part '+(dims.length+1),nominal:0,lower:0,upper:0,direction:1,unit:'mm'}
}
function changeRow(action,i){
  const next=copy(state.draft),dims=next.dimensions
  if(action==='add'){
    dims.push(blankRow(dims))
    i=dims.length-1
  }
  if(action==='copy')dims.splice(i+1,0,{...dims[i],id:freshId(dims)}),i++
  if(action==='remove')dims.splice(i,1)
  if(action==='up'||action==='down'){
    const j=i+(action==='up'?-1:1)
    ;[dims[i],dims[j]]=[dims[j],dims[i]]
    i=j
  }
  dialog.close()
  replace(next,action==='remove'?'Dimension removed · Undo to restore':null)
  if(action!=='remove')focusRow(i,action==='add'||action==='copy'?'name':'nominal')
}
function modal(title,content,large=false){
  dialog.classList.toggle('large',large)
  dialog.innerHTML=`<div class="modalHead"><h2 id="modalTitle">${esc(title)}</h2><button aria-label="Close" class="icon" data-act="close">${icon('close')}</button></div>${content}`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  const input=dialog.querySelector('input')
  if(input){input.focus();input.select()}
  else (dialog.querySelector('button.choice:not(:disabled),select')||dialog.querySelector('button')).focus({preventScroll:true})
}
const choice=(act,ico,label,desc='',disabled=false,danger=false)=>`<button class="choice ${danger?'danger':''}" data-act="${act}" ${disabled?'disabled':''}>${icon(ico)}<span>${esc(label)}${desc?`<small>${esc(desc)}</small>`:''}</span></button>`
const promptInput=(label,id,val)=>`<label>${label}<input id="${id}" name="${id}" value="${esc(val)}" autocomplete="off" required></label>`
const form=(fields,action)=>`<form>${fields}<p id="formError" class="error" role="alert"></p><div class="modalFoot"><button type="button" data-act="close">Cancel</button><button class="primary" type="submit">${action}</button></div></form>`
function onSubmit(callback){
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.target))
    if(Object.values(data).some(v=>!isText(v)))return $('#formError').textContent='Please fill in each field.'
    const err=callback(data)
    if(err)$('#formError').textContent=err
  }
}
function assembly(create){
  const obj=state.draft
  let n=1
  while([obj,...state.versions.map(v=>v.data)].some(a=>a.id===`assembly-${n}`))n++
  modal(create?'New assembly':'Edit assembly',form(promptInput('Assembly name','assemblyName',create?'New assembly':obj.name)+promptInput('Assembly ID','assemblyID',create?`assembly-${n}`:obj.id),create?'Create':'Apply'))
  onSubmit(({assemblyName,assemblyID})=>{
    dialog.close()
    replace({...(create?{dimensions:[blankRow([])]}:obj),id:assemblyID,name:assemblyName})
    if(create)focusRow(0,'name')
  })
}
let selected=0
function options(i){
  selected=i
  const d=state.draft.dimensions[i]
  modal(d.name,`<p>${esc(d.id)} · ${d.direction===1?'Adds to':'Subtracts from'} gap</p>
    ${choice('id','pencil','Edit part ID')}${choice('copy','copy','Duplicate dimension')}
    ${choice('up','up','Move up','',i===0)}${choice('down','down','Move down','',i===state.draft.dimensions.length-1)}
    ${choice('remove','trash','Remove dimension','',false,true)}`)
}
function partId(){
  const next=copy(state.draft)
  modal('Edit part ID',form(promptInput('Part ID','partID',next.dimensions[selected].id),'Apply'))
  onSubmit(({partID})=>{
    if(next.dimensions.some((d,i)=>i!==selected&&d.id===partID))return 'This ID is already in the stack.'
    next.dimensions[selected].id=partID
    dialog.close()
    replace(next)
  })
}
function save(){
  const num=state.versions.filter(v=>v.data.id===state.draft.id).length+1
  modal('Save version',`<p>${esc(state.draft.name)} · ${mm(analysis.min)} to ${mm(analysis.max)} mm</p>`+
    form(promptInput('Version name','versionName','Version '+num),'Save version'))
  onSubmit(({versionName})=>{
    state.versions.unshift({name:versionName,data:copy(state.draft),date:new Date().toISOString()})
    if(!persist()){
      state.versions.shift()
      return 'Device storage unavailable. Export JSON to keep an editable copy.'
    }
    dialog.close()
    tell(`Saved “${versionName}” on this device`)
  })
}
function listVersions(){
  const list=state.versions.map(({name,data,date},i)=>{
    const s=solve(data)
    return `<div class="dialogRow"><div><strong>${esc(name)}</strong><p>${esc(data.name)} · ${esc(data.id)}</p><p>${mm(s.min)} to ${mm(s.max)} mm · ${new Date(date).toLocaleString()}</p></div>
    <div class="group"><button class="outlined" data-act="restore" data-i="${i}">Open</button>
    <button class="icon" title="Compare" aria-label="Compare version ${state.versions.length-i}" data-act="compare" data-i="${i}" ${state.draft.dimensions.length?'':'disabled'}>${icon('compare')}</button>
    <button class="icon danger" title="Delete version" aria-label="Delete version ${state.versions.length-i}" data-act="delete" data-i="${i}">${icon('trash')}</button></div></div>`
  }).join('')
  modal('Open assembly',`<p>${list?'Saved versions on this device':'Save a version to reopen it here.'}</p>${list}
    <div style="margin-top:12px">${choice('import','in','Import JSON')}${choice('example','open','Open example','Rotor cover · ac-42')}</div>`,true)
}
function removeVersion(i){
  modal('Delete saved version?',`<p>${esc(state.versions[i].name)} · ${esc(state.versions[i].data.name)}</p>
    <div class="modalFoot"><button data-act="open">Cancel</button><button class="danger outlined" data-act="deleteYes" data-i="${i}">Delete</button></div>`)
}
function openData(data,msg){
  dialog.close()
  replace(copy(data),msg)
  window.scrollTo(0,0)
}
function compare(base){
  if(!state.versions.length){
    modal('Compare versions',`<p>Save a baseline, then edit the dimensions to see how the gap changes.</p><div class="modalFoot"><button class="primary" data-act="save">${icon('save')}Save baseline</button></div>`)
    return
  }
  const opts=`<option value="-1">Current</option>`+state.versions.map((v,i)=>`<option value="${i}">#${state.versions.length-i} · ${esc(v.name)} · ${esc(v.data.name)}</option>`).join('')
  modal('Compare versions',`<div class="pair"><label>Baseline<select id="base">${opts}</select></label><label>Comparison<select id="target">${opts}</select></label></div><div id="comparison"></div>`,true)
  $('#base').value=String(base)
  $('#base').onchange=$('#target').onchange=drawComparison
  drawComparison()
}
function drawComparison(){
  const lookup=select=>select.value==='-1'?state.draft:state.versions[Number(select.value)].data
  const a=lookup($('#base')),b=lookup($('#target')),left=solve(a),right=solve(b)
  const rows=[['min','Minimum'],['nominal','Nominal'],['max','Maximum'],['span','Span']].map(([f,label])=>`<tr><th scope="row">${label}</th><td>${mm(left[f])}</td><td>${mm(right[f])}</td><td>${delta(right[f]-left[f])}</td></tr>`).join('')
  const mapA=new Map(a.dimensions.map((d,i)=>[d.id,{d,i}])),mapB=new Map(b.dimensions.map((d,i)=>[d.id,{d,i}]))
  const describe=({d,i})=>`#${i+1} ${esc(d.name)} · ${d.direction===1?'+':'−'} ${d.nominal} (${positive(d.lower)}, ${positive(d.upper)}) ${d.unit}`
  const changes=[]
  for(const id of new Set([...mapA.keys(),...mapB.keys()])){
    const p=mapA.get(id),q=mapB.get(id)
    if(p&&q&&p.i===q.i&&['name','direction','nominal','lower','upper','unit'].every(f=>p.d[f]===q.d[f]))continue
    changes.push(`<div class="diff"><strong>${esc(id)} · ${!p?'Added':!q?'Removed':'Changed'}</strong>${p?`<p>From ${describe(p)}</p>`:''}${q?`<p>To ${describe(q)}</p>`:''}</div>`)
  }
  $('#comparison').innerHTML=`<table><thead><tr><th>Gap (mm)</th><th>From</th><th>To</th><th>Change</th></tr></thead><tbody>${rows}</tbody></table>
    <p>${esc(a.name)} (${esc(a.id)}) · ${condition(left)[0]} → ${esc(b.name)} (${esc(b.id)}) · ${condition(right)[0]}</p>
    <h3>Dimension changes · ${changes.length}</h3>${changes.join('')||'<p>All dimensions match.</p>'}`
}
function csv(obj){
  const fields=['assemblyId','assemblyName','id','name','direction','nominal','lower','upper','unit','span_mm','gap_nominal_mm','gap_min_mm','gap_max_mm']
  const s=solve(obj)
  const quote=v=>typeof v==='string'&&/[",\r\n]/.test(v)?`"${v.replaceAll('"','""')}"`:v
  const lines=obj.dimensions.map(d=>[obj.id,obj.name,d.id,d.name,d.direction,d.nominal,d.lower,d.upper,d.unit,mm(micro(d,'upper')-micro(d,'lower')),mm(s.nominal),mm(s.min),mm(s.max)].map(quote).join(','))
  return [fields.join(','),...lines].join('\r\n')+'\r\n'
}
function download(type){
  const obj=state.draft
  const blob=new Blob([type==='json'?JSON.stringify(obj,null,2):csv(obj)],{type:type==='json'?'application/json':'text/csv;charset=utf-8'})
  const anchor=document.createElement('a')
  anchor.href=URL.createObjectURL(blob)
  anchor.download=obj.id.replace(/[\\/:*?"<>|]/g,'_')+'.'+type
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(()=>URL.revokeObjectURL(anchor.href),30000)
  dialog.close()
}
$('#file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  try{
    const obj=checkImport(JSON.parse(await file.text()))
    openData(obj,'Imported '+obj.name)
  }catch(error){
    modal('Import failed',`<p>${error instanceof SyntaxError?'Choose a valid assembly JSON file.':esc(error.message)}</p><p style="margin-top:8px">Your current assembly is unchanged.</p><div class="modalFoot"><button data-act="close">Close</button><button class="primary" data-act="import">Choose file</button></div>`)
  }
}
function action(act,i){
  switch(act){
    case 'close':dialog.close();return
    case 'files':modal('Files',choice('new','new','New assembly','',invalid)+choice('open','open','Open saved version','',invalid)+choice('import','in','Import JSON','',invalid)+choice('export','out','Export JSON or CSV','',!analysis));return
    case 'new':assembly(true);return
    case 'rename':assembly(false);return
    case 'options':options(i);return
    case 'id':partId();return
    case 'open':listVersions();return
    case 'restore':openData(state.versions[i].data,'Opened '+state.versions[i].name);return
    case 'example':openData(example,'Opened example');return
    case 'delete':removeVersion(i);return
    case 'deleteYes':{
      const [item]=state.versions.splice(i,1)
      if(!persist()){state.versions.splice(i,0,item);modal('Delete failed','<p>Could not update device storage.</p>');return}
      listVersions()
      return
    }
    case 'import':dialog.close();$('#file').click();return
    case 'export':modal('Export assembly',choice('json','json','Export JSON','Editable drawing with original units and IDs')+choice('csv','csv','Export CSV','Dimensions, spans and gap in a spreadsheet'));return
    case 'json':case 'csv':download(act);return
    case 'save':save();return
    case 'compare':{
      const first=state.versions.findIndex(v=>v.data.id===state.draft.id)
      compare(i??Math.max(0,first));return
    }
    case 'info':modal('How the gap is calculated',`<h3>Signed dimensions</h3><p>Each length runs from nominal + lower to nominal + upper. Use signed deviations in mm or whole µm. 1 mm = 1000 µm.</p><h3>Gap limits</h3><p>For the minimum gap, add the shortest positive dimensions and subtract the longest negative dimensions. Reverse those choices for the maximum. Zero means contact. Negative values mean interference.</p><h3>Range contributors</h3><p>Each span is upper minus lower. The percentages show each part’s share of the total span. Select a part to edit it.</p>`);return
    case 'jump':focusRow(i,'lower');return
    case 'undo':go(true);return
    case 'redo':go(false);return
    case 'add':case 'up':case 'down':case 'copy':case 'remove':changeRow(act,selected);return
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]')
  if(!button||button.disabled)return
  action(button.dataset.act,button.dataset.i===undefined?undefined:Number(button.dataset.i))
})
document.addEventListener('keydown',e=>{
  if(dialog.open)return
  const key=e.key.toLowerCase()
  if(e.ctrlKey||e.metaKey){
    if(['z','y','s'].includes(key)){
      e.preventDefault()
      if(key==='s'){if(analysis)save();return}
      if(key==='z'&&!e.shiftKey)go(true)
      else if(!invalid)go(false)
    }
  }else if(e.target.closest('.row input')){
    if(key==='enter')e.target.blur()
    if(key==='escape'&&invalid)go(true)
  }
})
function compact(){
  $('#compact').hidden=$('#result').getBoundingClientRect().bottom>0
}
window.addEventListener('scroll',compact,{passive:true})
window.addEventListener('resize',()=>{scale();compact()})
persist()
render()
compact()
