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
;

const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const clone=v=>structuredClone(v)
const html=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const paths={
  plus:"M12 5v14M5 12h14",minus:"M5 12h14",
  open:"M3 18V6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2M5 20h14l3-9H6l-3 7a2 2 0 0 0 2 2Z",
  import:"M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  export:"M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  undo:"M8 5 3 10l5 5M3 10h11a6 6 0 0 1 6 6v2",redo:"m16 5 5 5-5 5m5-5H10a6 6 0 0 0-6 6v2",
  compare:"M9 5h11m-4-4 4 4-4 4M15 19H4l4-4m-4 4 4 4M4 4v7M20 13v7",
  save:"M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 3v6h9V4M7 21v-7h10v7",
  edit:"m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1Zm10-10 5 5",
  info:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5m0-9v.3",
  check:"M4 12.5 9.5 18 20 6",ok:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM7 12l3 3 7-7",
  warning:"M12 3 1.5 21h21ZM12 9v5m0 3v.3",
  x:"m6 6 12 12M6 18 18 6",more:"M5 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM19 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
  copy:"M10 9h10v12H10zM6 15H4V3h11v2",trash:"M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7",
  up:"m5 11 7-7 7 7m-7-7v16",down:"m5 13 7 7 7-7m-7 7V4",
  table:"M3 4h18v16H3ZM3 10h18M3 15h18M9 10v10m6-10v10",
  code:"M8 4H6v6l-3 2 3 2v6h2m8-16h2v6l3 2-3 2v6h-2",
  time:"M4 10a9 9 0 1 1 1 7M4 5v5h5m3-3v6l4 2"
}
const icon=(k,w=18)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
$$('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const units=['mm','µm'], props=['nominal','lower','upper'], labels=['Nominal','Lower','Upper']
const multiplier=u=>u==='mm'?1000:1
const micro=(n,u)=>Math.round(Number(n)*multiplier(u))
const format=(v,u='mm',signed=false)=>(signed&&v>0?'+':'')+(u==='mm'?(v/1000).toFixed(3):String(v))
function isText(s){return typeof s==='string' && s.trim().length>0}
function inspect(a,fromFile=false) {
  const errors=[], details=[]
  if(!isText(a?.id)||!isText(a?.name)) errors.push('Give the assembly a text ID and name.')
  if(!Array.isArray(a?.dimensions))return {errors:[...errors,'Expected a dimensions array.']}
  const ids=new Set()
  const dimensions=a.dimensions.map((d,index)=>{
    const row={},problems={}
    function issue(fields,message){
      fields.forEach(f=>problems[f]=message)
      errors.push(`Row ${index+1} · ${message}`)
    }
    details.push(problems)
    if(!d||typeof d!=='object'){issue(['name'],'Expected a dimension.');return}
    for(const f of ['id','name','unit','direction'])row[f]=d[f]
    if(!isText(d.name))issue(['name'],'Enter a part name.')
    if(!isText(d.id))issue(['id'],'Enter a part ID.')
    else if(ids.has(d.id))issue(['id'],`Duplicate ID “${d.id}”. Use a unique part ID.`)
    ids.add(d.id)
    if(![1,-1].includes(d.direction))issue(['direction'],'Direction must be 1 or -1.')
    if(!units.includes(d.unit))issue(['unit'],'Unit must be mm or µm.')
    props.forEach((key,i)=>{
      const raw=d[key],n=Number(raw),m=micro(n,d.unit)
      if(typeof raw!=='number'&&(fromFile||typeof raw!=='string'||!/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(raw.trim())))
        issue([key],`${labels[i]} must be a number.`)
      else if(!Number.isSafeInteger(m)||m/multiplier(d.unit)!==n)
        issue([key],`${labels[i]} must use ${d.unit==='mm'?'at most 3 decimal places in mm':'whole µm'}.`)
      else if(key==='nominal'&&m<0)issue([key],'Nominal must be at least zero.')
      row[key]=n
    })
    if(!Object.keys(problems).length){
      if(row.lower>row.upper)issue(['lower','upper'],'Lower must be less than or equal to upper.')
      else if(micro(row.nominal,d.unit)+micro(row.lower,d.unit)<0)issue(['nominal','lower'],'Nominal plus lower must be at least zero.')
    }
    return row
  })
  return {errors,details,data:{id:a.id,name:a.name,dimensions}}
}
// Sum in integer micrometres. Signed endpoints are ordered after applying direction.
function compute(a) {
  let min=0,max=0,nom=0
  const parts=a.dimensions.map((d,i)=>{
    const [n,l,h]=props.map(k=>micro(d[k],d.unit))
    const s=d.direction,lo=(n+l)*s,hi=(n+h)*s
    nom+=n*s; min+=Math.min(lo,hi); max+=Math.max(lo,hi)
    return {i,id:d.id,name:d.name,span:h-l}
  })
  return {min,nom,max,span:max-min,parts}
}
function status(r){
  if(!r)return ['No dimensions','warn']
  if(r.min>0)return ['Clearance','']
  if(r.max<0)return ['Interference','bad']
  if(!r.min&&!r.max)return ['Just touching','warn']
  if(!r.min)return ['Clearance or contact','warn']
  if(!r.max)return ['Interference or contact','warn']
  return ['Possible interference','warn']
}
const key='axial.clearance.v1'
const snapshot=(name,data)=>({name,data:clone(data),at:Date.now()})
const newRecord=(data,label)=>({data,versions:data.dimensions.length?[snapshot(label,data)]:[],updated:Date.now()})
const today=when=>new Date(when).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'})
let book,stored=true
try{book=JSON.parse(localStorage.getItem(key))}catch{}
if(!book)book={active:0,projects:[newRecord(sample,'Original drawing')],unit:'mm'}
let project,work,check,result,historyFor,editing,selectedIndex=0
const histories=new Map()
function persist(){
  try{localStorage.setItem(key,JSON.stringify(book));stored=true}catch{stored=false}
  const label=!stored?'Storage unavailable':check.errors.length?'Draft with errors':'Saved locally'
  $('#saved').innerHTML=icon(stored&&!check.errors.length?'ok':'warning')+label
}
function activate(i){
  book.active=i
  project=book.projects[i]
  if(!histories.has(project))histories.set(project,{undo:[],redo:[]})
  historyFor=histories.get(project)
  work=clone(project.draft||project.data)
  render()
  window.scrollTo(0,0)
}
function create(a,label){
  book.projects.unshift(newRecord(a,label))
  activate(0)
}
function checkpoint(){
  editing=null
  historyFor.undo.push(clone(work))
  historyFor.redo=[]
  project.updated=Date.now()
}
function travel(which){
  const stack=historyFor[which]
  if(!stack.length)return
  historyFor[which==='undo'?'redo':'undo'].push(clone(work))
  work=stack.pop()
  project.updated=Date.now()
  $('#toast').hidden=true
  render()
}
let delay
function toast(message,undo=false){
  clearTimeout(delay)
  $('#toast').innerHTML=html(message)+(undo?'<button data-act="undo">Undo</button>':'')
  $('#toast').hidden=false
  delay=setTimeout(()=>$('#toast').hidden=true,3600)
}

function gauge(r) {
  const el=$('#ruler')
  if(!r){el.innerHTML='';return}
  const width=Math.max(el.clientWidth,200)
  let lo=Math.min(r.min,r.nom),hi=Math.max(r.max,r.nom)
  const margin=Math.max(1,(hi-lo)*.11)
  if(lo>0&&lo<=2*(hi-lo))lo=0
  if(hi<0&&-hi<=2*(hi-lo))hi=0
  lo-=margin;hi+=margin
  const pos=n=>6+(n-lo)/(hi-lo)*(width-12)
  const zero=pos(0),a=pos(r.min),b=pos(r.max),n=pos(r.nom)
  let content=`<rect x="6" y="16" width="${width-12}" height="6" rx="3" fill="#456166"/>`
  const raw=(hi-lo)/(width>430?6:4)
  const base=10**Math.floor(Math.log10(raw))
  const step=Math.max(1,[1,2,2.5,5,10].map(s=>s*base).find(v=>v>=raw)||10*base)
  const start=Math.ceil(lo/step*5)
  let last=-100
  for(let t=0;t<150 && start+t<=Math.floor(hi/step*5);t++){
    const i=start+t
    const v=step*i/5,x=pos(v),major=i%5===0
    content+=`<path d="M${x} 30v${major?8:4}" stroke="${major?'#a3bcbd':'#5b767a'}"/>`
    if(major){
      const label=String(Number((v/multiplier(book.unit)).toFixed(5))),half=label.length*3.55
      if(x>half&&x+half<width&&x-half>last+4){
        content+=`<text x="${x}" y="54" text-anchor="middle" font-size="11.5" font-family="monospace" fill="${v===0?'#ffd1a6':'#aec6c6'}">${label}</text>`
        last=x+half
      }
    }
  }
  if(zero>=6&&zero<width-6)content+=`<path d="M${zero} 6v23" stroke="#ffb173" stroke-width="2"/>`
  const color=r.min>0?'#66e4bf':r.max<0?'#ff9179':'#ffca70'
  content+=`<path d="M${a} 19H${b}M${a} 12v14M${b} 12v14" stroke="${color}" stroke-width="5" stroke-linecap="round"/><circle cx="${n}" cy="19" r="7" fill="white" stroke="#15383a" stroke-width="2.5"/>`
  el.innerHTML=`<svg viewBox="0 0 ${width} 60" preserveAspectRatio="none">${content}</svg>`
}

function renderResults(){
  const unit=book.unit,fmt=v=>format(v,unit),r=result
  const keys=['min','nom','max'],titles=['Minimum','Nominal','Maximum']
  const values=keys.map(k=>r?fmt(r[k]):'—')
  const long=values.some(v=>v.length>6)
  $('#metrics').innerHTML=values.map((v,i)=>`<div><span>${titles[i]}</span><strong class="${long?'long':''}">${v}</strong></div>`).join('')
  const [label,tone]=check.errors.length?['Fix dimension errors','bad']:status(r)
  $('#condition').innerHTML=`<span class="badge ${tone}">${icon(tone?'warning':'ok',16)}${label}</span><span class="spacer"></span>${r?`<span>Span &nbsp; <b>${fmt(r.span)} ${unit}</b></span>`:''}`
  $('#floating').innerHTML=r?values.map((v,i)=>`<span><small>${['Min','Nominal','Max'][i]}</small>${v}</span>`).join('')+`<span>${unit}</span>${icon('up',15)}`:html(label)
  $$('[data-unit]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.unit===unit))
  $('#spanHead').textContent=`Span (${unit})`
  $('#total').textContent=`${unit} / share`
  gauge(r)
  if(!r){
    $('#bars').innerHTML=`<p class="empty">${check.errors.length?'Resolve the highlighted fields to update results.':'Add a dimension to calculate the gap.'}</p>`
    return
  }
  const sorted=[...r.parts].sort((a,b)=>b.span-a.span)
  const seen=new Set(),dupe=new Set()
  sorted.forEach(p=>seen.has(p.name)?dupe.add(p.name):seen.add(p.name))
  const peak=sorted[0].span
  $('#bars').innerHTML=sorted.map(({i,id,name,span})=>{
    const percent=r.span?100*span/r.span:0
    const share=percent>0&&percent<.05?'&lt;0.1':+percent.toFixed(1)
    const line=peak?span/peak*100:0
    return `<button class="contribution ${span===peak?'toprank':''}" data-target="${i}" title="${html(name)} · ${html(id)} · ${fmt(span)} ${unit}"><span class="part">${html(name)}${dupe.has(name)?`<small>${html(id)}</small>`:''}</span><span class="bar"><i style="width:${line}%"></i></span><b>${fmt(span)}</b><em>${share}%</em></button>`
  }).join('')
}


function displayValue(d,k){
  const n=Number(d[k])
  if(typeof d[k]==='string'&&(!d[k].trim()||!/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(d[k].trim())))return d[k]
  if(micro(n,d.unit)/multiplier(d.unit)!==n)return d[k]
  return format(micro(n,d.unit),d.unit,k!=='nominal')
}
function rowMarkup(d,i){
  const human=i+1
  const input=(f,label,value,mode='text')=>`<input data-key="${f}" aria-label="${label}, row ${human}" type="text" inputmode="${mode}" value="${html(value)}" autocomplete="off" spellcheck="false" aria-describedby="err${i}">`
  return `<div class="row grid" data-row="${i}">
    <div class="partlabel">${input('name','Part name',d.name)}${input('id','Part ID',d.id)}</div>
    <div class="dir" role="group" aria-label="Direction, row ${human}">${[1,-1].map((dir,j)=>`<button data-dir="${dir}" title="${j?'Subtract from':'Add to'} gap" aria-label="${j?'Subtract':'Add'}, row ${human}" aria-pressed="${d.direction===dir}">${icon(j?'minus':'plus')}</button>`).join('')}</div>
    ${props.map((k,j)=>`<label class="field"><span>${labels[j]}</span>${input(k,labels[j],displayValue(d,k),j?'text':'decimal')}</label>`).join('')}
    <label class="field"><span>Unit</span><select aria-label="Unit, row ${human}" data-key="unit">${units.map(u=>`<option ${u===d.unit?'selected':''}>${u}</option>`).join('')}</select></label>
    <span class="width"></span>
    <button class="more" data-act="more" title="Dimension options" aria-label="Options for ${html(d.name)}, row ${human}">${icon('more',19)}</button>
    <div class="error" id="err${i}" hidden></div>
  </div>`
}
function render(){
  editing=null
  $('#name').textContent=work.name
  $('#aid').textContent=work.id
  $('#count').textContent=work.dimensions.length
  document.title=work.name+' · Axial'
  $('#rows').innerHTML=work.dimensions.map(rowMarkup).join('')||'<div class="empty">Add the first dimension to start your stack.</div>'
  refresh()
}
function refresh(){
  check=inspect(work)
  const valid=!check.errors.length
  if(valid){
    project.data=check.data
    delete project.draft
  }else project.draft=clone(work)
  result=valid&&work.dimensions.length?compute(check.data):null
  persist()
  $$('[data-valid]').forEach(b=>b.disabled=!result)
  for(const k of ['undo','redo'])$(`[data-act="${k}"]`).disabled=!historyFor[k].length
  $$('.row').forEach((row,i)=>{
    const issues=check.details[i]
    const error=row.querySelector('.error')
    error.textContent=Array.from(new Set(Object.values(issues))).join(' ')
    error.hidden=!error.textContent
    row.querySelectorAll('input').forEach(field=>field.setAttribute('aria-invalid',!!issues[field.dataset.key]))
    row.querySelector('select').disabled=props.some(k=>issues[k])
    row.querySelectorAll('.field input').forEach(field=>field.classList.toggle('compact',field.value.length>=8))
    row.querySelector('.width').textContent=result?format(result.parts[i].span,book.unit):'—'
    row.querySelector('.more').setAttribute('aria-label',`Options for ${work.dimensions[i].name}, row ${i+1}`)
  })
  renderResults()
}
function focusRow(i,field='name'){
  const row=$(`[data-row="${i}"]`)
  if(!row)return
  row.scrollIntoView({block:'center'})
  const input=row.querySelector(`[data-key="${field}"]`)
  input.focus({preventScroll:true})
  input.select()
}
function makeID(){
  let i=work.dimensions.length+1
  while(work.dimensions.some(d=>d.id==='d'+i))i++
  return 'd'+i
}
$('#rows').addEventListener('input',e=>{
  const el=e.target
  if(!el.matches('input'))return
  if(editing!==el){checkpoint();editing=el}
  const d=work.dimensions[+el.closest('.row').dataset.row]
  d[el.dataset.key]=el.value
  refresh()
})
$('#rows').addEventListener('focusout',e=>{
  if(editing===e.target)editing=null
  const k=e.target.dataset.key
  if(props.includes(k)){
    const i=Number(e.target.closest('.row').dataset.row)
    if(!check.details[i][k])e.target.value=displayValue(work.dimensions[i],k)
    e.target.classList.toggle('compact',e.target.value.length>=8)
  }
})
$('#rows').addEventListener('change',e=>{
  if(!e.target.matches('select'))return
  const row=e.target.closest('.row'),i=+row.dataset.row,d=work.dimensions[i]
  const u=e.target.value
  checkpoint()
  props.forEach(k=>d[k]=micro(d[k],d.unit)/multiplier(u))
  d.unit=u
  props.forEach(k=>row.querySelector(`[data-key="${k}"]`).value=displayValue(d,k))
  refresh()
})

const modal=$('#modal')
const closeButton='<button type="button" class="quiet" data-act="close">Cancel</button>'
function show(title,body,wide=false){
  $('#toast').hidden=true
  modal.className=wide?'wide':''
  modal.innerHTML=`<div class="line dhead"><h2 id="dialogTitle">${html(title)}</h2><button data-act="close" aria-label="Close">${icon('x',20)}</button></div>${body}`
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function choice(action,symbol,text,detail='',attr=''){
  return `<button class="choice ${symbol==='trash'?'danger':''}" data-act="${action}" ${attr}>${icon(symbol,20)}<span>${html(text)}${detail?`<small>${html(detail)}</small>`:''}</span></button>`
}
function promptForm(title,fields,submit,handler){
  show(title,`<form id="prompt">${fields.map(([key,label,value])=>`<label>${label}<input name="${key}" value="${html(value)}" required></label>`).join('')}<div class="error" role="alert"></div><div class="tools">${closeButton}<button class="primary" type="submit">${submit}</button></div></form>`)
  $('#prompt input').select()
  $('#prompt').onsubmit=e=>{
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.target))
    if(!Object.values(data).every(isText)){$('#prompt .error').textContent='Fill in all fields.';return}
    const issue=handler(data)
    if(issue){$('#prompt .error').textContent=issue;return}
    modal.close()
  }
}
function assemblyForm(fresh=false){
  let id=1
  while(book.projects.some(p=>p.data.id==='assembly-'+id))id++
  promptForm(fresh?'New assembly':'Edit assembly',[
    ['name','Assembly name',fresh?'':work.name],
    ['id','Assembly ID',fresh?'assembly-'+id:work.id]
  ],fresh?'Create assembly':'Apply changes',({name,id})=>{
    if(fresh)create({name,id,dimensions:[]},'Original drawing')
    else if(name!==work.name||id!==work.id){
      checkpoint()
      work.name=name;work.id=id
      render()
    }
  })
}
function saveVersion(){
  if(!result)return
  const versions=project.versions
  let n=1
  while(versions.some(v=>v.name==='Version '+n))n++
  promptForm('Save version',[['name','Version name','Version '+n]],'Save version',({name})=>{
    if(versions.some(v=>v.name===name))return 'This version name is in use. Choose another name.'
    versions.push(snapshot(name,project.data))
    project.updated=Date.now()
    persist()
    toast(stored?`Saved “${name}” · Open Compare to review`:'Saved in this tab. Export a backup to keep your work.')
  })
}
function openLibrary(){
  const items=book.projects.map((p,i)=>({p,i})).sort((a,b)=>b.p.updated-a.p.updated).map(({p,i})=>{
    const detail=`${p.data.id} · ${p.data.dimensions.length} part${p.data.dimensions.length===1?'':'s'} · ${p.versions.length} version${p.versions.length===1?'':'s'} · ${today(p.updated)}${p.draft?' · Draft with errors':''}`
    return choice('activate',p===project?'ok':'open',p.data.name+(p===project?' · Current':''),detail,`data-index="${i}" aria-current="${p===project}"`)
  }).join('')
  const versions=project.versions.map((v,i)=>{
    const g=compute(v.data),u=book.unit
    const info=today(v.at)+' · '+format(g.min,u)+' to '+format(g.max,u)+' '+u
    return choice('restore','time',v.name,info,'data-version="'+i+'"')
  }).reverse().join('')
  const saved=versions?'<div class="version-list"><h3>Restore a version of '+html(project.data.name)+'</h3>'+versions+'</div>':''
  show('Open assembly',items+saved+'<div class="tools"><button class="outline" data-act="import">Import JSON</button><button class="primary" data-act="new">New assembly</button></div>')
}
function optionsFor(i){
  selectedIndex=i
  const d=work.dimensions[i]
  show(d.name||'Dimension options',
    `<p><code>${html(d.id)}</code></p>`+
    choice('copy','copy','Duplicate dimension')+
    choice('up','up','Move up','',i?'':'disabled')+
    choice('down','down','Move down','',i+1<work.dimensions.length?'':'disabled')+
    choice('remove','trash','Delete dimension'))
}
function mutateRow(action){
  const i=selectedIndex,rows=work.dimensions
  modal.close()
  checkpoint()
  if(action==='remove'){
    const removed=rows.splice(i,1)[0]
    render()
    toast(`Deleted ${removed.name}`,true)
    return
  }
  if(action==='copy'){
    rows.splice(i+1,0,{...rows[i],id:makeID()})
    render();focusRow(i+1)
  }else{
    const j=i+(action==='up'?-1:1)
    ;[rows[i],rows[j]]=[rows[j],rows[i]]
    render()
    $(`[data-row="${j}"] .more`).focus()
  }
}
function explain(){
  show('Calculating the gap',`<p>Each physical length ranges from nominal + lower to nominal + upper. Enter both deviations with their drawing signs. 1 mm = 1,000 µm.</p>
    <h3>Worst-case limits</h3><p>The minimum gap adds the shortest positive parts and subtracts the longest negative parts. The maximum uses the opposite limits. Each part can reach either limit independently.</p>
    <p>The white dot marks the signed sum of nominal lengths. The colored line covers the possible range. The orange tick marks zero when it is in view.</p>
    <h3>Reading the result</h3><p>Positive means clearance, zero means just touching and negative means interference. A range spanning both signs allows all three.</p>
    <h3>Contributors</h3><p>Each span is upper minus lower. The bars scale to the widest span. Shares use the total span. Select a part to edit it.</p>`)
}


function diffs(a,b){
  const before=new Map(a.dimensions.map((d,i)=>[d.id,{d,i}]))
  const changes=[]
  const description=d=>`${d.direction===1?'+':'−'} ${d.nominal} [${d.lower}, ${d.upper}] ${d.unit}`
  const change=(d,detail)=>changes.push(`<div class="change"><b>${html(d.name)}</b> <code>${html(d.id)}</code><p>${html(detail)}</p></div>`)
  if(a.id!==b.id||a.name!==b.name)change(b,`Assembly changed from ${a.name} (${a.id})`)
  b.dimensions.forEach((d,i)=>{
    const left=before.get(d.id)
    if(!left){change(d,'Added · '+description(d));return}
    const old=left.d
    const items=[]
    if(old.name!==d.name)items.push(`Name: ${old.name} → ${d.name}`)
    if(left.i!==i)items.push(`Row ${left.i+1} → ${i+1}`)
    if(old.direction!==d.direction)items.push(`Direction: ${old.direction>0?'add':'subtract'} → ${d.direction>0?'add':'subtract'}`)
    if(d.unit!==old.unit)items.push(`Unit: ${old.unit} → ${d.unit}`)
    props.forEach((f,j)=>{
      if(old[f]!==d[f]||old.unit!==d.unit)items.push(`${labels[j]}: ${old[f]} ${old.unit} → ${d[f]} ${d.unit}`)
    })
    if(items.length)change(d,items.join(' · '))
    before.delete(d.id)
  })
  before.forEach(({d})=>change(d,'Removed · '+description(d)))
  return changes.join('')||'<p>These dimensions are identical.</p>'
}
function restore(data,name){
  checkpoint()
  work=clone(data)
  render()
  modal.close()
  toast('Restored '+name,true)
}
function compare(){
  const entries=[{name:'Working copy',data:project.data,current:true},
    ...[...project.versions].reverse(),
    ...book.projects.filter(p=>p!==project&&p.data.id===project.data.id&&!p.draft&&p.data.dimensions.length).map(p=>({name:p.data.name+' ('+p.data.id+') · '+today(p.updated),data:p.data,other:true}))]
  if(entries.length===1){
    show('Compare versions','<p>Save the current dimensions as a version, then edit the working copy to see what changed.</p><div class="tools"><button data-act="save" class="primary">Save version</button></div>')
    return
  }
  const select=(label,id,index)=>`<label>${label}<select id="${id}">${entries.map((e,j)=>`<option value="${j}" ${j===index?'selected':''}>${html(e.name)}</option>`).join('')}</select></label>`
  show('Compare versions',`<div class="dual">${select('A · Reference','ref',1)}${select('B · Comparison','against',0)}</div><div id="diff"></div>`,true)
  function redraw(){
    const a=entries[+$('#ref').value],b=entries[+$('#against').value],u=book.unit
    const x=compute(a.data),y=compute(b.data)
    const rows=[['Minimum','min'],['Nominal','nom'],['Maximum','max'],['Span','span']].map(([label,k])=>
      `<div class="comparison"><span>${label}</span><span>${format(x[k],u)}</span><span>${format(y[k],u)}</span><span>${format(y[k]-x[k],u,true)}</span></div>`).join('')
    const restoreBtn=(v,id)=>!v.current&&!v.other?`<button class="outline" id="restore${id}">Restore ${id}</button>`:''
    $('#diff').innerHTML=`<div class="comparison first"><span>Gap (${u})</span><span>A</span><span>B</span><span>B − A</span></div>${rows}<p>${status(x)[0]} → ${status(y)[0]}</p><h3>Changes by part ID</h3><div class="changes">${diffs(a.data,b.data)}</div>
    <div class="tools">${restoreBtn(a,'A')}${restoreBtn(b,'B')}<button class="primary" data-act="close">Done</button></div>`
    if($('#restoreA'))$('#restoreA').onclick=()=>restore(a.data,a.name)
    if($('#restoreB'))$('#restoreB').onclick=()=>restore(b.data,b.name)
  }
  $('#ref').onchange=$('#against').onchange=redraw
  redraw()
}

function csv(data){
  const g=compute(data)
  const cells=v=>typeof v==='string'&&/[",\r\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v
  const header='assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm'
  const lines=data.dimensions.map((d,i)=>[data.id,data.name,d.id,d.name,d.direction,d.nominal,d.lower,d.upper,d.unit,
    ...[g.parts[i].span,g.nom,g.min,g.max].map(v=>format(v))].map(cells).join(','))
  return [header,...lines].join('\r\n')+'\r\n'
}
function download(kind){
  if(!result)return
  const a=project.data
  let content,ext='json',type='application/json'
  if(kind==='csv'){content=csv(a);ext='csv';type='text/csv;charset=utf-8'}
  else if(kind==='archive'){
    content=JSON.stringify({format:'Axial versions',assembly:a,versions:project.versions},null,2)
    ext='versions.json'
  }else content=JSON.stringify(a,null,2)
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([content],{type}))
  link.download=a.id.replace(/[\\/:*?"<>|]/g,'_')+'.'+ext
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  modal.close()
}
function exportOptions(){
  if(!result)return
  show('Export assembly',
    choice('json','code','Editable JSON','Current drawing in its original units')+
    choice('csv','table','Spreadsheet CSV','Original row units · spans and gaps in mm')+
    choice('archive','time','Version history JSON','Working copy and all saved versions'))
}
function readAssembly(data){
  const {errors,data:record}=inspect(data,true)
  if(errors.length)throw new Error(errors.join('\n'))
  if(!record.dimensions.length)throw new Error('Include at least one dimension.')
  return record
}
$('#pick').onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  try{
    const raw=JSON.parse(await file.text())
    if(raw?.format==='Axial versions'){
      const a=readAssembly(raw.assembly)
      if(!Array.isArray(raw.versions))throw new Error('Expected a list of versions.')
      const versions=raw.versions.map(v=>{
        if(!isText(v?.name)||!Number.isFinite(v.at))throw new Error('Invalid version name or date.')
        return {name:v.name,at:v.at,data:readAssembly(v.data)}
      })
      book.projects.unshift({data:a,versions,updated:Date.now()})
      activate(0)
    }else create(readAssembly(raw),'Imported drawing')
    toast('Assembly imported')
  }catch(error){
    const message=error instanceof SyntaxError?'The file is not valid JSON. Check its quotes, commas and brackets.':error.message
    show('Import failed',`<p>${html(file.name)}</p><p class="error" style="white-space:pre-line">${html(message)}</p><div class="tools"><button class="outline" data-act="close">Close</button><button class="primary" data-act="import">Choose file</button></div>`)
  }
}
const actions={
  new:()=>assemblyForm(true),
  edit:()=>assemblyForm(),
  open:openLibrary,
  activate:b=>{modal.close();activate(+b.dataset.index)},
  import:()=>{modal.close();$('#pick').click()},
  export:exportOptions,
  json:()=>download('json'),csv:()=>download('csv'),archive:()=>download('archive'),
  save:saveVersion,compare,
  restore:b=>{
    const v=project.versions[+b.dataset.version]
    restore(v.data,v.name)
  },
  undo:()=>travel('undo'),redo:()=>travel('redo'),
  close:()=>modal.close(),
  more:b=>optionsFor(+b.closest('.row').dataset.row),
  remove:()=>mutateRow('remove'),copy:()=>mutateRow('copy'),
  up:()=>mutateRow('up'),down:()=>mutateRow('down'),
  add:()=>{
    checkpoint()
    work.dimensions.push({id:makeID(),name:'Dimension '+(work.dimensions.length+1),direction:1,nominal:0,lower:0,upper:0,unit:'mm'})
    render();focusRow(work.dimensions.length-1)
  },
  top:()=>window.scrollTo(0,0),
  help:explain
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button||button.disabled)return
  const {act,unit,target,dir}=button.dataset
  if(act)actions[act](button)
  else if(unit){
    book.unit=unit
    refresh()
  }else if(target!==undefined)focusRow(+target,'nominal')
  else if(dir){
    const row=button.closest('.row'),d=work.dimensions[+row.dataset.row]
    if(d.direction===+dir)return
    checkpoint()
    d.direction=+dir
    row.querySelectorAll('[data-dir]').forEach(b=>b.setAttribute('aria-pressed',b===button))
    refresh()
  }
})
document.addEventListener('keydown',e=>{
  if(modal.open||e.isComposing||(!e.ctrlKey&&!e.metaKey))return
  const k=e.key.toLowerCase()
  if(k==='z'||k==='y'){e.preventDefault();travel(k==='y'||e.shiftKey?'redo':'undo')}
  if(k==='s'){e.preventDefault();saveVersion()}
})
activate(book.active)
new ResizeObserver(()=>gauge(result)).observe($('#ruler'))
new IntersectionObserver(([entry])=>{
  $('#floating').hidden=entry.boundingClientRect.bottom>=0
}).observe($('#metrics'))

