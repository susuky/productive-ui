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
const $=id=>document.getElementById(id)
const icons={
  plus:'M12 5v14M5 12h14',
  folder:'M3 7V5a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v1M3 7v11c0 1 .7 2 2 2h14l3-10H6L3 19',
  import:'M12 16V3m-5 8 5 5 5-5M4 16v4h16v-4',
  download:'M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6',
  save:'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h8V3M7 21v-8h10v8',
  edit:'M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
  undo:'M9 4 3 10l6 6M3 10h12a6 6 0 0 1 0 12',
  redo:'M15 4l6 6-6 6m6-6H9a6 6 0 0 0 0 12',
  compare:'M10 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h5zm4 0h5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5z',
  down:'m6 9 6 6 6-6',
  more:'M5 12a.7.7 0 1 0 0 .1M12 12a.7.7 0 1 0 0 .1M19 12a.7.7 0 1 0 0 .1',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7',
  up:'M12 20V4M5 11l7-7 7 7',
  moveDown:'M12 4v16m-7-7 7 7 7-7',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  close:'M6 6l12 12m0-12L6 18',
  json:'M8 3Q5 3 5 6v3q0 3-3 3 3 0 3 3v3q0 3 3 3M16 3q3 0 3 3v3q0 3 3 3-3 0-3 3v3q0 3-3 3',
  csv:'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11m6-11v11'
}
function icon(name){return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const copy=obj=>JSON.parse(JSON.stringify(obj))
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const nonempty=s=>typeof s==='string'&&s.trim()!==''
const fields=['nominal','lower','upper']
const labels={nominal:'Nominal',lower:'Lower',upper:'Upper'}
const factor=u=>u==='mm'?1000:1
function microns(n,unit){return Math.round(n*factor(unit))}
function validNumber(n,unit){
  const value=microns(n,unit)
  return Number.isFinite(n)&&Number.isSafeInteger(value)&&value/factor(unit)===n
}
function validateDimension(d){
  if(!d||typeof d!=='object'||Array.isArray(d))return ['name','Expected a dimension record.']
  if(!nonempty(d.id))return ['id','Enter a part ID.']
  if(!nonempty(d.name))return ['name','Enter a part name.']
  if(![1,-1].includes(d.direction))return ['direction','Direction must be 1 or −1.']
  if(!['mm','µm'].includes(d.unit))return ['unit','Use mm or µm.']
  for(const k of fields){
    if(typeof d[k]!=='number'||!Number.isFinite(d[k]))return [k,labels[k]+' requires a number.']
    if(!validNumber(d[k],d.unit))return [k,labels[k]+(d.unit==='mm'?' must use up to 3 decimal places in mm.':' must use whole µm.')]
  }
  if(d.nominal<0)return ['nominal','Nominal must be zero or greater.']
  if(d.lower>d.upper)return ['lower','Lower deviation must be ≤ upper deviation.']
  if(microns(d.nominal,d.unit)+microns(d.lower,d.unit)<0)return ['lower','Nominal plus lower deviation must be zero or greater.']
}
function readAssembly(raw){
  if(!raw||!nonempty(raw.id)||!nonempty(raw.name))throw Error('Enter an assembly ID and name as text.')
  if(!Array.isArray(raw.dimensions)||!raw.dimensions.length)throw Error('Include at least one dimension in the dimensions array.')
  const seen=new Set()
  const dimensions=raw.dimensions.map((d,i)=>{
    const error=validateDimension(d)
    if(error)throw Error('Dimension '+(i+1)+' · '+error[1])
    if(seen.has(d.id))throw Error('Dimension '+(i+1)+' · Duplicate ID “'+d.id+'”. Use unique IDs.')
    seen.add(d.id)
    const {id,name,direction,nominal,lower,upper,unit}=d
    return {id,name,direction,nominal,lower,upper,unit}
  })
  return {id:raw.id,name:raw.name,dimensions}
}
// Work in whole micrometres. Reversing a part exchanges its endpoints.
function results(a){
  let nominal=0,min=0,max=0
  const parts=a.dimensions.map((d,i)=>{
    const n=microns(d.nominal,d.unit),lo=microns(d.lower,d.unit),hi=microns(d.upper,d.unit)
    const sign=d.direction
    const low=sign*(n+(sign===1?lo:hi))
    const high=sign*(n+(sign===1?hi:lo))
    nominal+=sign*n
    min+=low
    max+=high
    return {i,name:d.name,id:d.id,span:hi-lo,min:low,max:high,nominal:sign*n}
  })
  return {nominal,min,max,span:max-min,parts}
}
function fit(r){
  if(r.min>0)return ['Clearance','good']
  if(r.max<0)return ['Interference','bad']
  if(!r.min&&!r.max)return ['Just touching','caution']
  if(r.min===0)return ['May touch','caution']
  if(r.max===0)return ['Interference or touch','bad']
  return ['Interference possible','caution']
}
const key='axial.v1:'+location.pathname.replace(/index\.html$/,'')
let data=copy(example),baseline=copy(data),unit='mm',versions=[],past=[],future=[],group=null,available=true,calc
try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved){
    data=saved.data
    baseline=saved.baseline
    unit=saved.unit
    versions=saved.versions
    past=saved.past||[]
    future=saved.future||[]
  }
}catch{available=false}
function store(){
  try{
    localStorage.setItem(key,JSON.stringify({data,baseline,unit,versions,past,future}))
    available=true
  }catch{available=false}
  $('storageWarn').hidden=available
  $('storageWarn').textContent='Device storage unavailable. Export JSON to keep your work.'
}
function setState(){
  const v=versions.find(v=>same(v.data,data))
  $('state').textContent=!available?'Session only':v?'Saved · '+v.label:same(data,example)?'Example':'Draft'
  $('state').title=$('state').textContent
  $('undo').disabled=!past.length
  $('redo').disabled=!future.length
}
function snapshot(){return {data:copy(data),baseline:copy(baseline)}}
function checkpoint(input=null){
  if(input&&group===input)return
  past.push(snapshot())
  if(past.length>80)past.shift()
  future=[]
  group=input
}
function change(fn,focus){
  checkpoint()
  fn()
  render()
  if(focus!==undefined)focusRow(focus)
}
function rewind(origin,target){
  if(!origin.length)return
  group=null
  target.push(snapshot())
  const prev=origin.pop()
  data=prev.data
  baseline=prev.baseline
  render()
}
$('undo').onclick=()=>rewind(past,future)
$('redo').onclick=()=>rewind(future,past)
function format(v,u=unit){return (v/factor(u)).toFixed(u==='mm'?3:0)}
const signed=(n)=>n>0?'+'+n:String(n)
function inputValue(d,k){
  if(typeof d[k]!=='number'||!validNumber(d[k],d.unit))return d[k]
  const n=d[k].toFixed(d.unit==='mm'?3:0)
  return k!=='nominal'&&d[k]>0?'+'+n:n
}
function numberValue(text){
  const v=text.trim().replace('−','-').replace(',','.')
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)&&Number.isFinite(+v)?+v:text
}
function uniqueId(){
  let i=1
  while(data.dimensions.some(d=>d.id==='dim-'+i))i++
  return 'dim-'+i
}
function addPart(){
  const d={id:uniqueId(),name:'New part',direction:1,nominal:0,lower:0,upper:0,unit}
  change(()=>data.dimensions.push(d),data.dimensions.length)
}
function focusRow(i,field='name'){
  const input=$('row'+i)?.querySelector('[data-field="'+field+'"]')
  if(input){input.focus({preventScroll:true}); input.select();input.closest('.row').scrollIntoView({block:'center',behavior:'instant'})}
}
$('add').onclick=addPart
function partRow(d,i){
  const name=esc(d.name),id=esc(d.id)
  return '<div class="row" id="row'+i+'" data-row="'+i+'" role="group" aria-label="Part '+(i+1)+' · '+id+'">'+
    '<div class="part"><input aria-label="Part name '+(i+1)+'" data-field="name" value="'+name+'" title="'+name+'" autocomplete="off"><span class="partId" title="'+id+'">'+id+'</span></div>'+
    '<div class="direction" aria-label="Direction" role="group">'+
      '<button data-direction="1" title="Add to gap" aria-label="Add '+id+' to gap" aria-pressed="'+(d.direction===1)+'">+</button>'+
      '<button data-direction="-1" title="Subtract from gap" aria-label="Subtract '+id+' from gap" aria-pressed="'+(d.direction===-1)+'">−</button></div>'+
    fields.map(k=>'<div class="number"><span>'+(k==='nominal'?'Nominal':labels[k]+' dev.')+'</span><input aria-label="'+labels[k]+' '+(k==='nominal'?'':'deviation ')+id+'" inputmode="decimal" autocomplete="off" spellcheck="false" data-field="'+k+'" value="'+esc(inputValue(d,k))+'" class="'+(k==='nominal'?'':'signed')+'">'+
      (k==='nominal'?'':'<button type="button" class="flip" title="Reverse sign" data-flip="'+k+'" aria-label="Reverse '+k+' sign, '+id+'">±</button>')+'</div>').join('')+
    '<select aria-label="Unit '+id+'"><option '+(d.unit==='mm'?'selected':'')+'>mm</option><option '+(d.unit==='µm'?'selected':'')+'>µm</option></select>'+
    '<button class="flat square more" aria-label="Part options for '+id+'" title="Edit ID, move, duplicate or remove">'+icon('more')+'</button>'+
    '<div class="error" role="alert" id="error'+i+'"></div></div>'
}
function render(){
  $('title').textContent=data.name
  $('rename').title='Edit '+data.name+' · '+data.id
  document.title=data.name+' · Axial'
  $('aid').textContent=data.id
  $('aid').title=data.id
  $('count').textContent=data.dimensions.length
  $('rows').innerHTML=data.dimensions.length?data.dimensions.map(partRow).join(''):'<p class="empty">Add a dimension to calculate the gap.</p>'
  update()
}
function update(){
  let valid=true
  data.dimensions.forEach((d,i)=>{
    const row=$('row'+i),err=validateDimension(d)
    row.querySelectorAll('[aria-invalid]').forEach(el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')})
    const error=$('error'+i)
    if(error.textContent!==(err?.[1]||''))error.textContent=err?.[1]||''
    if(err){
      valid=false
      const el=row.querySelector('[data-field="'+err[0]+'"]')
      if(el){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',error.id)}
    }
  })
  calc=valid&&data.dimensions.length?results(data):null
  $('export').disabled=$('save').disabled=$('compare').disabled=!calc
  draw()
  store()
  setState()
}
$('rows').oninput=e=>{
  const el=e.target,k=el.dataset.field
  if(!k)return
  const i=+el.closest('.row').dataset.row
  checkpoint(el)
  data.dimensions[i][k]=k==='name'?el.value:numberValue(el.value)
  update()
}
$('rows').addEventListener('focusout',e=>{
  group=null
  const el=e.target,k=el.dataset.field
  if(!k)return
  const i=+el.closest('.row').dataset.row,d=data.dimensions[i]
  if(k==='name'){el.title=el.value;return}
  if(d&&validNumber(d[k],d.unit))el.value=inputValue(d,k)
})
$('rows').onchange=e=>{
  const el=e.target
  if(el.tagName!=='SELECT')return
  const i=+el.closest('.row').dataset.row,d=data.dimensions[i],u=el.value
  if(!fields.every(k=>validNumber(d[k],d.unit))){
    el.value=d.unit
    notify('Correct the values before converting units.')
    return
  }
  change(()=>{
    for(const k of fields)d[k]=microns(d[k],d.unit)/factor(u)
    d.unit=u
  })
  $('row'+i).querySelector('select').focus({preventScroll:true})
}
$('rows').onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  const row=btn.closest('.row'),i=+row.dataset.row,d=data.dimensions[i]
  const {direction,flip}=btn.dataset
  if(direction){
    if(+direction===d.direction)return
    checkpoint()
    d.direction=+direction
    row.querySelectorAll('[data-direction]').forEach(b=>b.setAttribute('aria-pressed',b===btn))
    update()
  }else if(flip){
    const el=row.querySelector('[data-field="'+flip+'"]')
    checkpoint()
    if(typeof d[flip]==='number'&&d[flip])d[flip]=-d[flip]
    else d[flip]=el.value==='-'?0:'-'
    el.value=inputValue(d,flip)
    update()
    if(d[flip]==='-')el.focus()
  }else partActions(i)
}
function draw(){
  const [status,tone]=calc?fit(calc):[data.dimensions.length?'Check values':'Empty stack','off']
  $('status').textContent=status
  $('status').className=tone
  $('mm').setAttribute('aria-pressed',unit==='mm')
  $('um').setAttribute('aria-pressed',unit==='µm')
  const metrics=[['min','Minimum'],['nominal','Nominal'],['max','Maximum']]
  const values=compact=>metrics.map(([k,l])=>{
    const n=calc?format(calc[k]):'—'
    return '<div><small>'+(k==='nominal'&&!compact?'<i class="diamond"></i>':'')+l+(compact?' · '+unit:'')+'</small><strong class="'+(n.length>6?'long ':'')+(calc&&calc[k]<0?'below':calc&&calc[k]===0?'zero':'')+'">'+n+'</strong></div>'
  }).join('')
  $('values').innerHTML=values(false)
  $('smallResults').innerHTML=values(true)
  gauge()
  contributors()
}
function gauge(){
  const box=$('gauge')
  if(!calc){box.textContent=data.dimensions.length?'Correct the highlighted values to calculate the gap.':'Add a dimension to begin.';return}
  const w=box.clientWidth,h=box.clientHeight
  if(!w)return
  const {min,max,nominal,span}=calc
  let low=Math.min(min,nominal),high=Math.max(max,nominal)
  // Include contact when it is near the interval. Far from zero, keep small variations visible.
  const distance=Math.max(high-low,1)
  if(low>0&&low<=distance*1.25)low=0
  if(high<0&&-high<=distance*1.25)high=0
  const range=Math.max(high-low,1)
  const ticks=Math.max(3,Math.floor((w-40)/(unit==='mm'?68:53)))
  const ideal=(range*1.15)/ticks
  const mag=10**Math.floor(Math.log10(ideal))
  const step=Math.max(1,Math.ceil([1,2,2.5,5,10].find(n=>mag*n>=ideal)*mag))
  const left=Math.floor((low-.07*range)/step)*step
  const right=Math.ceil((high+.07*range)/step)*step
  const pad=Math.min(w/4,Math.max(format(left).length,format(right).length)*3.6+3)
  const x=v=>pad+(w-2*pad)*(v-left)/(right-left)
  const y=h-45,positive='#60e6c2',negative='#ff929b',zero='#ffca7a'
  const colour=v=>v===0?zero:v<0?negative:positive
  let out='<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg">'
  const line=(a,b,c,d,stroke,sw=1,extra='')=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+extra+'/>'
  const labelEvery=Math.max(1,Math.ceil((pad*2+7)/(x(left+step)-x(left))))
  for(let j=0;j<=Math.round((right-left)/step);j++){
    const v=left+j*step,p=x(v)
    out+=line(p,7,p,y+18,v===0?zero:'#37506c',1,v===0?'stroke-dasharray="3 3"':'')
    if((v/step)%labelEvery===0)out+='<text x="'+p+'" y="'+(h-6)+'" fill="'+(v===0?zero:'#b5c6da')+'" font-size="11" font-family="monospace" text-anchor="middle">'+(v===0?'0':format(v))+'</text>'
    const sub=step%5===0?5:step%2===0?2:1
    for(let s=1;s<sub&&v<right;s++){
      const pos=x(v+s*step/sub)
      out+=line(pos,y+12,pos,y+17,'#57708d')
    }
  }
  out+=line(2,y,w-2,y,'#405871',5)
  if(min<0)out+=line(x(min),y,x(Math.min(0,max)),y,negative,8)
  if(max>0)out+=line(x(Math.max(0,min)),y,x(max),y,positive,8)
  for(const v of [min,max])out+=line(x(v),y-10,x(v),y+10,colour(v),3)
  const p=x(nominal)
  out+='<path fill="white" stroke="#152943" stroke-width="2" d="M'+p+' '+(y-10)+'l10 10-10 10-10-10z"/></svg>'
  box.innerHTML=out
}
function contributors(){
  $('total').textContent=calc?'Span '+format(calc.span)+' '+unit:''
  if(!calc){
    $('ranks').innerHTML=data.dimensions.length?data.dimensions.map(d=>'<div class="rank"><span class="name">'+esc(d.name||d.id)+'</span><span class="sum">—</span><span class="pct">—</span><span class="track"></span></div>').join(''):'<div class="empty">No range to rank</div>'
    return
  }
  const ordered=calc.parts.slice().sort((a,b)=>b.span-a.span)
  const max=ordered[0].span,names=new Map()
  for(const p of ordered)names.set(p.name,(names.get(p.name)||0)+1)
  $('ranks').innerHTML=ordered.map(p=>{
    const name='<span class="label">'+esc(p.name)+'</span>'+(names.get(p.name)>1?'<span class="code">· '+esc(p.id)+'</span>':'')
    const pct=calc.span?p.span*100/calc.span:0
    return '<button class="rank '+(max&&p.span===max?'top':'')+'" data-index="'+p.i+'" title="Edit '+esc(p.name)+' · '+esc(p.id)+'"><span class="name">'+name+'</span><span class="sum">'+format(p.span)+' '+unit+'</span><span class="pct">'+(pct>0&&pct<.5?'&lt;1':Math.round(pct))+'%</span><span class="track"><i style="width:'+(max?p.span*100/max:0)+'%"></i></span></button>'
  }).join('')
}
$('ranks').onclick=e=>{
  const rank=e.target.closest('.rank')
  if(rank)focusRow(+rank.dataset.index,'lower')
}
function expandRanks(open){
  $('ranks').hidden=!open
  $('rankToggle').setAttribute('aria-expanded',open)
}
$('rankToggle').onclick=()=>expandRanks($('ranks').hidden)
const smallLayout=matchMedia('(max-width:760px)')
function sizeRanks(){
  $('rankToggle').disabled=!smallLayout.matches
  if(!smallLayout.matches)expandRanks(true)
}
smallLayout.addEventListener('change',sizeRanks)
sizeRanks()
for(const id of ['mm','um'])$(id).onclick=()=>{
  unit=id==='mm'?'mm':'µm'
  draw();store()
}
new ResizeObserver(gauge).observe($('gauge'))
const showBar=()=>$('floating').hidden=$('values').getBoundingClientRect().bottom>0
window.addEventListener('scroll',showBar,{passive:true})
window.addEventListener('resize',showBar)
const modal=$('modal')
let toastTimer
function notify(message){
  clearTimeout(toastTimer)
  $('toast').textContent=message
  $('toast').hidden=false
  toastTimer=setTimeout(()=>$('toast').hidden=true,3200)
}
document.addEventListener('focusin',e=>{
  if(e.target.matches('input,select'))$('toast').hidden=true
  if(e.target.matches('.number input')&&matchMedia('(pointer:coarse)').matches){
    const input=e.target
    requestAnimationFrame(()=>{if(input===document.activeElement&&input.value!=='-')input.select()})
  }
})
function dialog(title,body,wide=false){
  $('toast').hidden=true
  modal.className=wide?'wide':''
  modal.innerHTML='<div class="cap"><h2 id="modalTitle">'+esc(title)+'</h2><button class="flat square" id="close" aria-label="Close">'+icon('close')+'</button></div>'+body
  $('close').onclick=()=>modal.close()
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function option(id,type,label,detail='',disabled=false){
  return '<button class="option" id="'+id+'" '+(disabled?'disabled':'')+'>'+icon(type)+'<span>'+esc(label)+(detail?'<small>'+esc(detail)+'</small>':'')+'</span></button>'
}
function form(title,body,submit,handler,actionClass='primary'){
  dialog(title,'<form>'+body+'<p class="error" id="err" role="alert"></p><div class="actions"><button class="flat" type="button" id="cancel">Cancel</button><button class="'+actionClass+'" type="submit">'+submit+'</button></div></form>')
  $('cancel').onclick=()=>modal.close()
  modal.querySelector('form').onsubmit=e=>{
    e.preventDefault()
    const msg=handler()
    if(msg)$('err').textContent=msg
    else modal.close()
  }
  const input=modal.querySelector('input')
  if(input){input.focus();input.select()}
}
function field(id,label,value){
  return '<label>'+label+'<input id="'+id+'" value="'+esc(value)+'" autocomplete="off" required></label>'
}
function rename(create){
  const id=create?'assembly-'+Date.now():data.id
  form(create?'New assembly':'Assembly details',field('newName','Assembly name',create?'Untitled assembly':data.name)+field('newId','Assembly ID',id),create?'Create':'Apply',()=>{
    const name=$('newName').value, id=$('newId').value
    if(!nonempty(id)||!nonempty(name))return 'Enter an assembly name and ID.'
    if(create){
      const assembly={id,name,dimensions:[{id:'dim-1',name:'New part',direction:1,nominal:0,lower:0,upper:0,unit}]}
      loadAssembly(assembly)
      setTimeout(()=>focusRow(0))
    }else if(id!==data.id||name!==data.name)change(()=>Object.assign(data,{name,id}))
  })
}
$('new').onclick=()=>rename(true)
$('rename').onclick=()=>rename(false)
function partActions(i){
  const list=data.dimensions,d=list[i]
  dialog(d.name||'Part options',
    option('editPart','edit','Edit part details',d.id)+
    option('up','up','Move up','',!i)+option('down','moveDown','Move down','',i===list.length-1)+
    option('duplicate','copy','Duplicate dimension')+option('remove','trash','Remove dimension'))
  $('editPart').onclick=()=>form('Part details',field('partName','Part name',d.name)+field('partId','Part ID',d.id),'Apply',()=>{
    const name=$('partName').value,id=$('partId').value
    if(!nonempty(name)||!nonempty(id))return 'Enter a part name and ID.'
    if(list.some(other=>other!==d&&other.id===id))return 'That part ID is already used.'
    if(id!==d.id||name!==d.name)change(()=>Object.assign(d,{name,id}))
  })
  for(const [id,step] of [['up',-1],['down',1]])$(id).onclick=()=>{
    modal.close()
    change(()=>list.splice(i+step,0,...list.splice(i,1)),i+step)
  }
  $('duplicate').onclick=()=>{
    modal.close()
    change(()=>list.splice(i+1,0,{...d,id:uniqueId()}),i+1)
  }
  $('remove').onclick=()=>{
    modal.close()
    change(()=>list.splice(i,1))
    notify('Dimension removed · Undo to restore')
  }
}
function loadAssembly(a){
  change(()=>{data=copy(a);baseline=copy(a)})
  window.scrollTo(0,0)
}
function saveVersion(){
  let n=1
  while(versions.some(v=>v.data.id===data.id&&v.label==='Version '+n))n++
  const name='Version '+n
  form('Save version',field('versionName','Version name',name)+'<p>Saved on this device. Export JSON to reopen on another computer.</p>','Save version',()=>{
    const label=$('versionName').value.trim()
    if(!label)return 'Enter a version name.'
    versions.unshift({label,time:Date.now(),data:copy(data)})
    store()
    if(!available){
      versions.shift()
      return 'Storage unavailable. Export JSON to save this assembly.'
    }
    setState()
    notify('Saved · '+label)
  })
}
$('save').onclick=saveVersion
const when=v=>new Date(v.time).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'})
function openVersions(){
  dialog('Open assembly',
    '<div class="split"><button class="outline" id="make">'+icon('plus')+'New</button><button class="soft" id="pick">'+icon('import')+'Import JSON</button></div>'+
    '<h3 style="margin:22px 0 4px">Saved versions</h3>'+
    (versions.length?versions.map((v,i)=>{
      const r=results(v.data)
      return '<div class="file">'+option('file'+i,'folder',v.data.name+' · '+v.label,v.data.id+' · '+when(v)+' · '+format(r.min)+' to '+format(r.max)+' '+unit)+'<button class="flat square" id="del'+i+'" aria-label="Delete '+esc(v.label)+'">'+icon('trash')+'</button></div>'
    }).join(''):'<p style="margin:4px 0 15px">No saved versions on this device.</p>')+
    option('sample','folder','Rotor cover','Example assembly'))
  $('make').onclick=()=>rename(true)
  $('pick').onclick=pickFile
  $('sample').onclick=()=>{modal.close();loadAssembly(example)}
  versions.forEach((v,i)=>{
    $('file'+i).onclick=()=>{modal.close();loadAssembly(v.data);notify('Opened · '+v.label)}
    $('del'+i).onclick=()=>form('Delete saved version?','<p>'+esc(v.data.name)+' · '+esc(v.label)+' · '+when(v)+'</p>','Delete',()=>{
      versions.splice(i,1)
      store();setState()
      setTimeout(openVersions)
    },'danger')
  })
}
$('open').onclick=openVersions
function pickFile(){ $('picker').value='';$('picker').click() }
$('import').onclick=pickFile
$('picker').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
    const raw=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
    const a=readAssembly(raw)
    if(modal.open)modal.close()
    loadAssembly(a)
    notify('Imported · '+a.name)
  }catch(error){
    dialog('Cannot import assembly','<p>'+esc(error instanceof SyntaxError?'This file is not valid JSON.':error.message)+'</p><div class="actions"><button class="primary" id="retry">Choose another JSON</button></div>')
    $('retry').onclick=pickFile
  }
}
function csv(){
  const header='assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm'
  const quote=v=>typeof v==='string'?'"'+v.replaceAll('"','""')+'"':v
  const lines=data.dimensions.map((d,i)=>[data.id,data.name,d.id,d.name,d.direction,d.nominal,d.lower,d.upper,d.unit,calc.parts[i].span/1000,calc.nominal/1000,calc.min/1000,calc.max/1000].map(quote).join(','))
  return [header,...lines,''].join('\r\n')
}
function download(ext){
  const json=ext==='json'
  const blob=new Blob([json?JSON.stringify(data,null,2)+'\n':csv()],{type:(json?'application/json':'text/csv')+';charset=utf-8'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=data.id.replace(/[^a-zA-Z0-9_.-]/g,'_')+'.'+ext
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),15000)
  modal.close()
}
$('export').onclick=()=>{
  dialog('Export assembly',option('json','json','Editable JSON','Original dimensions, units and IDs')+option('csv','csv','Spreadsheet CSV','Dimensions, contribution spans and gap results'))
  $('json').onclick=()=>download('json')
  $('csv').onclick=()=>download('csv')
}
function compare(){
  const choices=[{label:'Current · '+data.name,data}]
  const add=(label,a)=>choices.push({label:label+' · '+a.name,data:a})
  versions.forEach(v=>add(v.label+(versions.some(other=>other!==v&&other.label===v.label&&other.data.name===v.data.name)?' · '+when(v):''),v.data))
  add('As opened',baseline)
  const last=past.find(s=>s.data.dimensions.length&&s.data.dimensions.every(d=>!validateDimension(d))&&!same(s.data,data))
  if(last)add('Before last change',last.data)
  let ref=choices.findIndex((v,i)=>i>0&&v.data.id===data.id&&!same(v.data,data))
  if(ref<0)ref=choices.findIndex((v,i)=>i>0&&!same(v.data,data))
  if(ref<0)ref=1
  const choose=(id,label,sel)=>'<label>'+label+'<select id="'+id+'">'+choices.map((v,i)=>'<option value="'+i+'" '+(i===sel?'selected':'')+'>'+esc(v.label)+'</option>').join('')+'</select></label>'
  dialog('Compare versions','<div class="split">'+choose('from','Reference',ref)+choose('to','Compare to',0)+'</div><div id="difference"></div>',true)
  function difference(){
    const a=choices[$('from').value].data,b=choices[$('to').value].data
    const before=results(a),after=results(b)
    const delta=n=>(n>0?'+':'')+format(n)
    const metric=(name,k)=>'<tr><th>'+name+'</th><td>'+format(before[k])+'</td><td>'+format(after[k])+'</td><td>'+delta(after[k]-before[k])+'</td></tr>'
    const tabs='<table><thead><tr><th>Gap ('+unit+')</th><th>From</th><th>To</th><th>Change</th></tr></thead><tbody>'+metric('Minimum','min')+metric('Nominal','nominal')+metric('Maximum','max')+metric('Span','span')+'</tbody></table>'
    const old=new Map(a.dimensions.map((d,i)=>[d.id,i])),now=new Map(b.dimensions.map((d,i)=>[d.id,i]))
    const changes=[]
    const desc=d=>(d.direction===1?'+':'−')+d.nominal+' ['+signed(d.lower)+', '+signed(d.upper)+'] '+d.unit
    for(const [id,j] of now){
      const i=old.get(id),x=a.dimensions[i],y=b.dimensions[j]
      const title='<b>'+esc(y.name)+' · '+esc(id)+'</b>'
      if(!x)changes.push(title+' · Added<br>'+desc(y))
      else if(!same(x,y)){
        const min=after.parts[j].min-before.parts[i].min,max=after.parts[j].max-before.parts[i].max
        changes.push(title+(x.name!==y.name?' · Was '+esc(x.name):'')+'<br>'+desc(x)+' → '+desc(y)+'<br>Δ min '+delta(min)+' '+unit+' · Δ max '+delta(max)+' '+unit)
      }
    }
    for(const d of a.dimensions)if(!now.has(d.id))changes.push('<b>'+esc(d.name)+' · '+esc(d.id)+'</b> · Removed<br>'+desc(d))
    if(!changes.length&&!same([...old.keys()],[...now.keys()]))changes.push('Part order changed.')
    $('difference').innerHTML=tabs+'<div id="changes"><h3>'+fit(before)[0]+' → '+fit(after)[0]+'</h3>'+
      (changes.length?changes.map(c=>'<p>'+c+'</p>').join(''):'<p>Dimensions are identical.</p>')+'</div>'
  }
  $('from').onchange=$('to').onchange=difference
  difference()
}
$('compare').onclick=compare
document.addEventListener('keydown',e=>{
  if(modal.open)return
  if(e.key==='Enter'&&e.target.dataset.field){e.preventDefault();e.target.blur();return}
  if(!(e.metaKey||e.ctrlKey)||e.altKey)return
  const k=e.key.toLowerCase()
  if(k==='z'||k==='y'){
    e.preventDefault()
    $(k==='y'||e.shiftKey?'redo':'undo').click()
  }else if(k==='s'){e.preventDefault();$('save').click()}
})
render()
showBar()
